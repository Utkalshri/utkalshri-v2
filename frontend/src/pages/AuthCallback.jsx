import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      // This exchanges ?code=... in the URL for a session
      const { error } = await supabase.auth.exchangeCodeForSession(window.location.href);
      // If you’re using hash-based redirect (older flows), you could also call supabase.auth.getSession()
      // which parses URL fragments automatically.
      navigate(error ? "/login" : "/");
    })();
  }, [navigate]);

  return <p className="p-6">Finishing sign in…</p>;
}
