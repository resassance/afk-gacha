package com.doloredo.fantasywaifuarena;

import com.vk.id.AccessToken;
import com.vk.id.VKID;
import com.vk.id.VKIDAuthFail;
import com.vk.id.auth.AuthCodeData;
import com.vk.id.auth.VKIDAuthCallback;
import com.vk.id.auth.VKIDAuthParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ArenaAuth")
public class ArenaAuth extends Plugin {
    private static final String CLIENT = "54997886";
    private static final String REDIRECT = "vk" + CLIENT + "://vk.ru/blank.html";
    private PluginCall pending;
    private static boolean initialized;

    @PluginMethod
    public void login(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (pending != null || !REDIRECT.equals(call.getString("redirectUrl"))
                || !call.getString("state", "").matches("[a-f0-9]{64}")
                || !call.getString("codeChallenge", "").matches("[a-zA-Z0-9_-]{43}")) {
                call.reject("Invalid login request");
                return;
            }
            pending = call;
            try {
                if (!initialized) {
                    VKID.Companion.init(getContext().getApplicationContext());
                    initialized = true;
                }
                VKIDAuthParams.Builder params = new VKIDAuthParams.Builder();
                params.setState(call.getString("state"));
                params.setCodeChallenge(call.getString("codeChallenge"));
                params.setUseOAuthProviderIfPossible(true);
                VKID.Companion.getInstance().authorize(getActivity(), new VKIDAuthCallback() {
                    @Override public void onAuthCode(AuthCodeData data, boolean isCompletion) {
                        if (pending != call) return;
                        if (!isCompletion || data.getCode().isEmpty() || data.getDeviceId().isEmpty()) {
                            fail(call);
                            return;
                        }
                        JSObject response = new JSObject();
                        response.put("state", call.getString("state"));
                        response.put("code", data.getCode());
                        response.put("device_id", data.getDeviceId());
                        pending = null;
                        call.resolve(response);
                    }

                    @Override public void onAuth(AccessToken token) { fail(call); }
                    @Override public void onFail(VKIDAuthFail error) { fail(call); }
                }, params.build());
            } catch (RuntimeException error) {
                fail(call);
            }
        });
    }

    private void fail(PluginCall call) {
        if (pending != call) return;
        pending = null;
        call.reject("VK ID sign-in incomplete");
    }

    @Override protected void handleOnDestroy() {
        if (pending != null) fail(pending);
    }
}
