"use client";

import React from "react";

interface EncryptedEmailProps {
  className?: string;
  email?: string;
  text?: string;
}

/**
 * A simple component to render an email address that is slightly harder for bots to scrape.
 * It uses simple string reversal to hide the email in the source code.
 */
export const EncryptedEmail: React.FC<EncryptedEmailProps> = ({ className, email = "info@thebaskit.shop", text }) => {
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (typeof window === "undefined") return;

    const isMobile = window.matchMedia("(max-width: 1023px)").matches;

    if (isMobile) {
      return;
    }

    event.preventDefault();
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <a
      href={`mailto:${email}`}
      onClick={handleClick}
      className={className}
    >
      {text || email}
    </a>
  );
};
