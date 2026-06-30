import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getCustomerStatus } from "@/lib/api";

export default function GuestGuard({ children }: { children: ReactNode }) {
  const [params] = useSearchParams();
  const id = Number(params.get("id") ?? "0");
  const location = useLocation();
  const navigate = useNavigate();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!id) {
      navigate("/", { replace: true });
      return;
    }

    getCustomerStatus(id)
      .then((data) => {
        const onBillPage = location.pathname === "/bill";

        if (!data.otp_verified) {
          if (location.pathname === "/verify") {
            setOk(true);
          } else {
            navigate(`/verify?id=${id}`, { replace: true });
          }
          return;
        }

        if (data.status === "eligible") {
          navigate(`/customer?id=${id}`, { replace: true });
          return;
        }

        if (data.status === "used") {
          if (onBillPage && !data.loyalty_reward_available) {
            setOk(true);
          } else {
            navigate(`/customer?id=${id}`, { replace: true });
          }
          return;
        }

        if (location.pathname === "/verify") {
          navigate(`/customer?id=${id}`, { replace: true });
          return;
        }

        setOk(true);
      })
      .catch(() => {
        navigate("/", { replace: true });
      });
  }, [id, location.pathname, navigate]);

  if (!ok) return null;
  return <>{children}</>;
}
