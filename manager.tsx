import { init, setUserId, track } from '@amplitude/analytics-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Platform,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import appsFlyer from 'react-native-appsflyer';
import { SafeAreaView } from 'react-native-safe-area-context';
import { requestTrackingPermission } from 'react-native-tracking-transparency';
import { WebView } from 'react-native-webview';
import RootNavigator from './_layout';

const ANDROID_APP_ID = '6753748480';
const AF_DEV_KEY = 'F7mWBo45JCYBWnfcqT9cve';
const AMPLITUDE_API_KEY = '8c831699d29f96f69c26ce85c98b42a1';
const BLACK_URL = 'https://mediagamevan.com/WgCPj4Lj';

const PERSISTENCE_KEY_SHOW_CLOAK = '@showMyCloak';
const PERSISTENCE_KEY_CLOAK_URL = '@myCloakUrl';

export const MANAGER = () => {
    const [cloakUrl, setCloakUrl] = useState<string | null>(null);
    const [black, setBlack] = useState<boolean | null>(null);
    const [showLoader, setShowLoader] = useState(false);

    const fetchedRef = useRef(false);

    const [canGoBack, setCanGoBack] = useState(false);
    const [canGoForward, setCanGoForward] = useState(false);

    const onNavigationStateChange = (navState: any) => {
        setCanGoBack(navState.canGoBack);
        setCanGoForward(navState.canGoForward);
    };

    const webViewRef = useRef<any>(null);

    useEffect(() => {
        (async () => {
            const alreadyShowedCloak = await AsyncStorage.getItem(PERSISTENCE_KEY_SHOW_CLOAK);
            const savedUrl = await AsyncStorage.getItem(PERSISTENCE_KEY_CLOAK_URL);

            const appsflyerId = await new Promise<string>(resolve => {
                appsFlyer.getAppsFlyerUID((err, uid) => resolve(uid || 'uid_not_found'));
            });

            init(AMPLITUDE_API_KEY);
            setUserId(appsflyerId);
            track('app_open');

            if (alreadyShowedCloak === 'true' && savedUrl) {
                console.log("Restoring cloak url:", savedUrl);
                setCloakUrl(savedUrl);
                setBlack(true);
                setShowLoader(false);
            } else if (alreadyShowedCloak === 'false') {
                console.log("Restoring AppNavigator (no cloak)");
                setBlack(false);
                setShowLoader(false);
            } else {
                setShowLoader(true);
            }

            appsFlyer.onInstallConversionData(async (res) => {
                console.log("onInstallConversionData WORKING:", res);

                if (res?.data) {
                    track('af_attribution', { data: res.data });
                    console.log('af_attribution', { data: res.data })
                } else {
                    track('af_attribution_error');
                    console.log('af_attribution_error', { data: res.data })
                }

                const alreadyShowedCloak = await AsyncStorage.getItem(PERSISTENCE_KEY_SHOW_CLOAK);
                if (alreadyShowedCloak !== null) {
                    console.log("[DEBUG] Decision already saved, skip fetch:", alreadyShowedCloak);
                    return;
                }

                if (fetchedRef.current) {
                    console.log("[DEBUG] Skip second AppsFlyer callback");
                    return;
                }
                fetchedRef.current = true;

                let url = '';
                if (res?.data) {
                    const data = res.data;
                    const params = {
                        campaign: data.campaign,
                        campaign_id: data.campaign_id,
                        ad_group: data.adgroup,
                        ad_group_id: data.adgroup_id,
                        media_source: data.media_source,
                        appsflyer_id: appsflyerId,
                        af_status: data.af_status,
                        af_channel: data.af_channel,
                        af_adset: data.af_adset,
                        external_id: data.af_sub1,
                        adset_id: data.adset_id,
                        adset: data.adset,
                        gclid: data.gclid,
                        app_id: ANDROID_APP_ID,
                    };
                    const query = Object.entries(params)
                        .filter(([_, value]) => value !== undefined && value !== null && value !== '')
                        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
                        .join('&');
                    url = `${BLACK_URL}?${query}`;
                } else {
                    track('af_attribution_error');
                    url = `${BLACK_URL}?` +
                        `appsflyer_id=${encodeURIComponent(appsflyerId)}` +
                        `&app_id=${encodeURIComponent(ANDROID_APP_ID)}` +
                        `&media_source=organic`;
                }

                console.log("Final cloakUrl candidate:", url);

                try {
                    const res = await fetch(url, { method: 'GET' });
                    console.log("Fetch GET status:", res.status, "url:", url);

                    if (res.status === 404) {
                        console.log("Cloak URL returned 404, showing AppNavigator");
                        setBlack(false);
                        await AsyncStorage.setItem(PERSISTENCE_KEY_SHOW_CLOAK, 'false');
                        await AsyncStorage.removeItem(PERSISTENCE_KEY_CLOAK_URL);
                    } else {
                        console.log("Cloak URL is valid, saving to AsyncStorage:", url);
                        setBlack(true);
                        setCloakUrl(url);
                        await AsyncStorage.setItem(PERSISTENCE_KEY_SHOW_CLOAK, 'true');
                        await AsyncStorage.setItem(PERSISTENCE_KEY_CLOAK_URL, url);
                    }
                } catch (e) {
                    console.log("Fetch error:", e);
                    setBlack(false);
                    await AsyncStorage.setItem(PERSISTENCE_KEY_SHOW_CLOAK, 'false');
                    await AsyncStorage.removeItem(PERSISTENCE_KEY_CLOAK_URL);
                }
                setShowLoader(false);
            });

            appsFlyer.initSdk({
                devKey: AF_DEV_KEY,
                appId: ANDROID_APP_ID,
            });

            await handleATT();
        })();
    }, []);

    if (showLoader || black === null) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#ffffff" />
            </View>
        );
    }

    if (black && cloakUrl) {
        console.log("Rendering WebView with:", cloakUrl);
        return (
            <SafeAreaView style={styles.container}>
                <WebView
                    ref={webViewRef}
                    key={cloakUrl}
                    source={{ uri: cloakUrl }}
                    style={styles.container}
                    allowsInlineMediaPlayback={true}
                    onLoadStart={() => console.log("WebView start load:", cloakUrl)}
                    onLoadEnd={() => console.log("WebView finished load:", cloakUrl)}
                    onError={() => {
                        setBlack(false);
                    }}
                    onNavigationStateChange={onNavigationStateChange}
                />
                <View style={styles.hud}>

                    <TouchableOpacity onPress={() => webViewRef.current.goBack()} disabled={!canGoBack} style={{width: 20, height: 20}}>
                        <Image source={require('@/assets/images/arrow-left.png')} style={{width: 20, height: 20, tintColor: canGoBack ? 'white' : 'gray'}} />
                    </TouchableOpacity>

                    <TouchableOpacity  onPress={() => webViewRef.current.goForward()}
                        disabled={!canGoForward} style={{width: 20, height: 20}}>
                        <Image source={require('@/assets/images/arrow-right.png')} style={{width: 20, height: 20, tintColor: canGoForward ? 'white' : 'gray'}} />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    console.log("Rendering fallback AppNavigator");
    return <RootNavigator />;
};

async function handleATT() {
    if (Platform.OS === 'ios') {
        try {
            const status = await requestTrackingPermission();
            console.log('[ATT] Status:', status);

            const eventProperties = {
                status,
            };
            track('att', eventProperties);

            return status;
        } catch (e) {
            console.log('[ATT] Error:', e);
            const eventProperties = {
                error: e,
            };
            track('att_error', eventProperties);
        }
    }
    return null;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'black' },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'black',
    },
    hud: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: 10,
        backgroundColor: 'black',
    },
});
