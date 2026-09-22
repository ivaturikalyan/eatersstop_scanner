import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { checkAuth, getToken } from "@/lib/api";

export default function PublicOnly({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setOk(true);
      return;
    }
    checkAuth().then((res) => {
      if (res.authenticated) {
        navigate("/admin", { replace: true });
      } else {
        setOk(true);
      }
    }).catch(() => {
      // If auth check fails, show the login page
      setOk(true);
    });
  }, [navigate]);

  if (!ok) return null;
  return <>{children}</>;
}
