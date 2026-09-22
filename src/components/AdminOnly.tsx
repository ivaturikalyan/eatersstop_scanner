import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { checkAuth, getToken } from "@/lib/api";

export default function AdminOnly({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      navigate("/admin/login", { replace: true });
      return;
    }
    checkAuth().then((res) => {
      if (res.authenticated) {
        setOk(true);
      } else {
        navigate("/admin/login", { replace: true });
      }
    }).catch(() => {
      // If auth check fails, redirect to login
      navigate("/admin/login", { replace: true });
    });
  }, [navigate]);

  if (!ok) return null;
  return <>{children}</>;
}
