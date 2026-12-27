#!/bin/bash
# Vercel "Ignored Build Step" for the three apps built from this repo (quizy, school, kings).
# Exit 0 = skip this build, exit 1 = build. Skips only when every changed file belongs to the
# OTHER apps, so shared code, styles and config changes still rebuild everything.
APP="$1"
CHANGED=$(git diff --name-only HEAD^ HEAD 2>/dev/null) || exit 1
[ -z "$CHANGED" ] && exit 1
SCHOOL='src/components/school/|src/lib/school/|scripts/i18n/|public/i18n/|public/art/school/|public/privacy\.html|public/delete-account\.html'
# public/.well-known/assetlinks.json is shared by all three apps (Android app links), so a change there rebuilds every app.
KINGS='src/components/kings/|src/lib/kings|public/art/kings/'
case "$APP" in
  school) OTHER="^($KINGS)" ;;
  kings) OTHER="^($SCHOOL)" ;;
  quizy) OTHER="^($SCHOOL|$KINGS)" ;;
  *) exit 1 ;;
esac
if echo "$CHANGED" | grep -Evq "$OTHER"; then
  echo "Changes affect $APP: building."
  exit 1
fi
echo "Only other apps changed: skipping the $APP build to save deployment storage."
exit 0
