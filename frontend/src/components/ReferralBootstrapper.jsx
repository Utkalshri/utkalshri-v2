import { useEffect } from "react";
import { getRefFromURL, stashRef, popStashedRef } from "../lib/referral";
import { attachReferral } from "../lib/api/discounts";
import { useAuth } from "../context/AuthContext"; // your existing hook

export default function ReferralBootstrapper() {
  const { user } = useAuth();

  // stash ?ref= from the URL as soon as app loads
  useEffect(() => {
    const code = getRefFromURL();
    if (code) stashRef(code);
  }, []);

  // after login/signup, attach referral once
  useEffect(() => {
    if (!user?.id) return;
    const code = popStashedRef();
    if (!code) return;
    attachReferral({ userId: user.id, code }).catch(() => {});
  }, [user?.id]);

  return null;
}
