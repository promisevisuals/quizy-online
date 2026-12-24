/**
 * School @ Home also ships as an Android app on Google Play (a wrapper around this website).
 * Google Play does not allow an app to point people to paying outside Google Play, so when the
 * page is opened from the Play Store app we hide the learning-pass price and the "message us to buy"
 * steps. Parents can still type a pass code they already have. The website is unchanged.
 */
const PACKAGE = "com.promisevisuals.schoolathome";
const KEY = "sh-play-app";

export function isPlayApp(): boolean {
  if (typeof window === "undefined") return false;
  try {
    // The Android app opens the site with this referrer; remember it for this visit
    // (sessionStorage, so the same site opened in Chrome is not affected).
    if (document.referrer.startsWith(`android-app://${PACKAGE}`) || new URLSearchParams(location.search).get("app") === "play") {
      sessionStorage.setItem(KEY, "1");
    }
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
