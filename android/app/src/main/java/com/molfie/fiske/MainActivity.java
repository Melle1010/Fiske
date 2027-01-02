package com.molfie.fiske;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.Network;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.Display;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.window.OnBackInvokedDispatcher;

/**
 * Hela appen: spelet från nätet i helskärm. Spelets egen del av appen är prototyp/appen.js.
 * Allt annat (spara offline, konto, uppdateringar) sköter spelet självt, så appen behöver bara en ny version när något här ändras.
 */
public class MainActivity extends Activity {
    private static final long STARTBILD_MAX = 12000;      // ms: så länge får startbilden ligga kvar som mest när sidan är inne

    private final Handler huvud = new Handler(Looper.getMainLooper());
    private FrameLayout rot;
    private WebView web;
    private View startbild, felruta;
    private boolean fel;                 // den senaste laddningen av sidan gick inte
    private long krasch = -60000;
    private ConnectivityManager.NetworkCallback natet;

    @Override
    protected void onCreate(Bundle sparat) {
        super.onCreate(sparat);
        rot = new FrameLayout(this);
        rot.setBackgroundColor(getColor(R.color.bakgrund));
        rot.setOnApplyWindowInsetsListener((v, i) -> tangentbord(i));
        setContentView(rot);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::bakat);
        helskarm();
        snabbSkarm();
        startbild = byggStartbild();
        rot.addView(startbild, helaYtan());
        nyttSpel();
        lyssnaPaNatet();
    }

    // ---------- spelet ----------
    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void nyttSpel() {
        try {
            web = new WebView(this);
        } catch (RuntimeException e) {   // Android System WebView saknas eller håller på att uppdateras
            visaFel();
            return;
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                       // det sparade spelet
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);                                 // samma storlek som i webbläsaren, annars spricker knapparna när telefonen har stor text
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " FiskeApp/" + BuildConfig.VERSION_NAME);
        web.setBackgroundColor(getColor(R.color.bakgrund));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        if (Build.VERSION.SDK_INT >= 35) web.setRequestedFrameRate(View.REQUESTED_FRAME_RATE_CATEGORY_HIGH);      // se snabbSkarm
        web.addJavascriptInterface(new Bro(), "FiskeApp");  // bara spelets egen adress får öppnas här, se shouldOverrideUrlLoading
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new Klient());
        rot.addView(web, 0, helaYtan());
        web.loadUrl(BuildConfig.START);
    }

    /** Det som spelet får be appen om (prototyp/appen.js). */
    private class Bro {
        @JavascriptInterface
        public void klar() { huvud.post(MainActivity.this::visaSpelet); }

        @JavascriptInterface
        public void vaken(boolean pa) {
            huvud.post(() -> {
                if (pa) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }

    private class Klient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            String u = r.getUrl().toString();
            if (u.startsWith(BuildConfig.START) && !u.contains("integritetspolicy")) return false;
            if (r.isForMainFrame() && ("https".equals(r.getUrl().getScheme()) || "mailto".equals(r.getUrl().getScheme()))) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* ingen webbläsare */ }
            }
            return true;
        }

        @Override
        public void onPageStarted(WebView v, String url, android.graphics.Bitmap ikon) {
            fel = false;
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);      // sidan som bad om det är borta
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            if (!fel) huvud.postDelayed(MainActivity.this::visaSpelet, STARTBILD_MAX);
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) visaFel(); }

        @Override
        public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse s) { if (r.isForMainFrame()) visaFel(); }

        // telefonen behövde minnet, eller spelet kraschade: börja om i stället för att hela appen stängs. Det sparade spelet är kvar
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v != web) return true;
            rot.removeView(web);
            web.destroy();
            web = null;
            long nu = SystemClock.elapsedRealtime(), sedan = nu - krasch;
            krasch = nu;
            if (sedan < 20000) visaFel(); else nyttSpel();
            return true;
        }
    }

    private void visaSpelet() {
        if (startbild == null || fel) return;
        View b = startbild;
        startbild = null;
        b.animate().alpha(0).setDuration(250).withEndAction(() -> rot.removeView(b));
    }

    // ---------- bakåt ----------
    // spelet stänger det som är öppet (FISKE_BAK i appen.js). Finns inget att stänga läggs appen undan, som andra spel
    private void bakat() {
        if (web == null || fel) { moveTaskToBack(true); return; }
        web.evaluateJavascript("!!(window.FISKE_BAK&&window.FISKE_BAK())", svar -> { if (!"true".equals(svar)) moveTaskToBack(true); });
    }

    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { bakat(); }      // Android 12 och äldre

    // ---------- inget nät ----------
    private void visaFel() {
        fel = true;
        if (startbild == null) { startbild = byggStartbild(); rot.addView(startbild, helaYtan()); if (felruta != null) felruta.bringToFront(); }
        if (felruta == null) { felruta = byggFelruta(); rot.addView(felruta, helaYtan()); }
        felruta(true);
    }

    private void felruta(boolean pa) { if (felruta != null) felruta.setVisibility(pa ? View.VISIBLE : View.GONE); }

    private void igen() {
        if (!fel) return;
        fel = false;
        felruta(false);                  // startbilden ligger under, tills spelet är framme eller det inte gick den här gången heller
        if (web == null) nyttSpel(); else web.loadUrl(BuildConfig.START);
    }

    private void lyssnaPaNatet() {
        natet = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network n) { huvud.postDelayed(MainActivity.this::igen, 500); }
        };
        try { getSystemService(ConnectivityManager.class).registerDefaultNetworkCallback(natet); } catch (RuntimeException e) { natet = null; }
    }

    // ---------- helskärm ----------
    @SuppressWarnings("deprecation")
    private void helskarm() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    // Så många bilder i sekunden som skärmen klarar. Annars visar många telefoner en app i 60 fast Chrome får 90 eller 120, och då ser kartan ryckig ut när båten åker
    private void snabbSkarm() {
        @SuppressWarnings("deprecation") Display d = Build.VERSION.SDK_INT >= 30 ? getDisplay() : getWindowManager().getDefaultDisplay();
        if (d == null) return;
        Display.Mode nu = d.getMode(), bast = nu;
        for (Display.Mode m : d.getSupportedModes())
            if (m.getPhysicalWidth() == nu.getPhysicalWidth() && m.getPhysicalHeight() == nu.getPhysicalHeight() && m.getRefreshRate() > bast.getRefreshRate() + .5f) bast = m;
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.preferredDisplayModeId = bast.getModeId();
        getWindow().setAttributes(p);
        if (Build.VERSION.SDK_INT >= 35) getWindow().setFrameRatePowerSavingsBalanced(false);
    }

    // tangentbordet (namn och lösenord) får inte täcka fältet man skriver i: spelet blir lägre så länge det är uppe
    @SuppressWarnings("deprecation")
    private WindowInsets tangentbord(WindowInsets i) {
        if (Build.VERSION.SDK_INT < 30) {     // här räknas knapparna längst ner med även när de är gömda
            int b = i.getSystemWindowInsetBottom();
            rot.setPadding(0, 0, 0, b > i.getStableInsetBottom() ? b : 0);
            return i;
        }
        rot.setPadding(0, 0, 0, i.getInsets(WindowInsets.Type.ime()).bottom);
        return new WindowInsets.Builder(i).setInsets(WindowInsets.Type.ime(), Insets.NONE).build();
    }

    @Override
    public void onWindowFocusChanged(boolean har) { super.onWindowFocusChanged(har); if (har) helskarm(); }

    @Override
    protected void onStart() { super.onStart(); if (web != null) web.onResume(); }

    @Override
    protected void onStop() { if (web != null) web.onPause(); super.onStop(); }

    @Override
    protected void onDestroy() {
        huvud.removeCallbacksAndMessages(null);
        if (natet != null) getSystemService(ConnectivityManager.class).unregisterNetworkCallback(natet);
        if (web != null) { rot.removeView(web); web.destroy(); web = null; }
        super.onDestroy();
    }

    // ---------- startbilden och felrutan ----------
    private View byggStartbild() {
        FrameLayout f = new FrameLayout(this);
        f.setBackgroundColor(getColor(R.color.bakgrund));
        ImageView i = new ImageView(this);
        i.setImageResource(R.drawable.start);
        f.addView(i, new FrameLayout.LayoutParams(dp(160), dp(160), Gravity.CENTER));      // samma plats och storlek som Androids egen startbild
        return f;
    }

    private View byggFelruta() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setPadding(dp(32), dp(32), dp(32), dp(32));
        l.setBackgroundColor(getColor(R.color.bakgrund));
        l.setClickable(true);
        ImageView i = new ImageView(this);
        i.setImageResource(R.drawable.start);
        l.addView(i, new LinearLayout.LayoutParams(dp(120), dp(120)));
        l.addView(text(R.string.inget_nat, 28, 24));
        l.addView(text(R.string.inget_nat_mer, 19, 10));
        Button b = new Button(this);
        b.setText(R.string.igen);
        b.setAllCaps(false);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 21);
        b.setTypeface(b.getTypeface(), android.graphics.Typeface.BOLD);
        b.setTextColor(Color.WHITE);
        b.setStateListAnimator(null);
        GradientDrawable g = new GradientDrawable();
        g.setColor(getColor(R.color.gron));
        g.setCornerRadius(dp(30));
        b.setBackground(g);
        b.setPadding(dp(36), 0, dp(36), 0);
        b.setOnClickListener(v -> igen());
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(60));
        p.topMargin = dp(28);
        l.addView(b, p);
        return l;
    }

    private TextView text(int id, int storlek, int luft) {
        TextView t = new TextView(this);
        t.setText(id);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, storlek);
        t.setTypeface(t.getTypeface(), android.graphics.Typeface.BOLD);
        t.setTextColor(getColor(R.color.text));
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, dp(luft), 0, 0);
        return t;
    }

    private static FrameLayout.LayoutParams helaYtan() { return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT); }

    private int dp(int x) { return Math.round(x * getResources().getDisplayMetrics().density); }
}
