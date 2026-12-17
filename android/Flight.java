package com.allwebmedia.solardrift.earth;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;

public class Flight extends Activity {
    private WebView game;
    private static final String LOCAL = "https://appassets.androidplatform.net/";
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        game = new WebView(this);
        setContentView(game);
        WebSettings s = game.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        game.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                String path = url.getPath();
                if (!url.toString().startsWith(LOCAL) || path == null || path.contains("..")) return null;
                String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(MimeTypeMap.getFileExtensionFromUrl(url.toString()));
                if (path.endsWith(".js")) mime = "application/javascript";
                if (path.endsWith(".wasm")) mime = "application/wasm";
                if (path.endsWith(".b64")) mime = "text/plain";
                try {
                    return new WebResourceResponse(mime == null ? "application/octet-stream" : mime, null,
                        getAssets().open(path.substring(1)));
                } catch (IOException missing) { return null; }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if ("solardrift://vr".equals(request.getUrl().toString())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://media.allwebgroup.com/solar-drift-vr/?v=38")));
                    } catch (ActivityNotFoundException e) {
                        Toast.makeText(Flight.this,"Open Quest Browser to use VR",Toast.LENGTH_LONG).show();
                    }
                    return true;
                }
                return !request.getUrl().toString().startsWith(LOCAL);
            }
        });
        game.loadUrl(LOCAL+"index.html");
    }
    @Override protected void onPause() { game.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); game.onResume(); }
    @Override protected void onDestroy() { game.destroy(); super.onDestroy(); }
}
