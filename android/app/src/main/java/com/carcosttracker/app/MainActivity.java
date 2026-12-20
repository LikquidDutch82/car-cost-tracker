package com.carcosttracker.app;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsetsController;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#0F1419"));
        getWindow().setNavigationBarColor(Color.parseColor("#0F1419"));
        // Darken the webview backdrop so no white flashes through system bar areas.
        int viewId = getResources().getIdentifier("webview", "id", getPackageName());
        if (viewId != 0) {
            android.view.View v = findViewById(viewId);
            if (v instanceof android.webkit.WebView) {
                ((android.webkit.WebView) v).setBackgroundColor(Color.parseColor("#0F1419"));
            }
        }
    }
}
