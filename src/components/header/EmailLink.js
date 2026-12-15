import React from "react";
import {contactInfo} from "../../portfolio";

export default function EmailLink({id, className, onClick}) {
  const email = contactInfo.email_address;
  if (!email) return null;

  return (
    <a
      id={id}
      className={className}
      href={"mailto:" + email}
      title={email}
      aria-label={"Email Justin J. Zheng at " + email}
      onClick={onClick}
    >
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="1.75" y="4.5" width="20.5" height="15" rx="2.25" />
        <path d="m2.5 6 8.25 6.25a2.06 2.06 0 0 0 2.5 0L21.5 6" />
      </svg>
    </a>
  );
}
