package com.doloredo.fantasywaifuarena;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onPause() {
        notifyGame(true);
        super.onPause();
    }

    @Override
    public void onResume() {
        super.onResume();
        notifyGame(false);
    }

    private void notifyGame(boolean paused) {
        if (bridge == null) return;
        var view = bridge.getWebView();
        view.evaluateJavascript("window.arenaActivityPaused?.(" + paused + ")", null);
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            view.postDelayed(() -> view.evaluateJavascript(
                "typeof gameBooted !== 'undefined' && gameBooted && [gameSuspended,profile?.revision,!!profile?.dirty,!!profile?.pending,newerSave,refreshingProfile]",
                state -> android.util.Log.d("ArenaSync", (paused ? "pause " : "resume ") + state)
            ), 2500);
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        registerPlugin(ArenaAuth.class);
        super.onCreate(state);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                bridge.getWebView().evaluateJavascript(
                    "window.arenaBack ? window.arenaBack() : false",
                    handled -> { if (!"true".equals(handled)) moveTaskToBack(true); }
                );
            }
        });
    }
}
