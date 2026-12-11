import React from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/LanguageContext";

/** Shown on /order while online ordering is switched off. */
function OrderingComingSoon() {
  const { t } = useI18n();

  return (
    <div className="r66-order-page">
      <div className="r66-order-shell r66-order-coming-soon">
        <h1 className="r66-order-title">{t("order.comingSoonTitle")}</h1>
        <p className="r66-order-subtitle">{t("order.comingSoonBody")}</p>
        <Link to="/menu" className="r66-order-coming-soon-link">
          {t("home.viewMenu")}
        </Link>
      </div>
    </div>
  );
}

export default OrderingComingSoon;
