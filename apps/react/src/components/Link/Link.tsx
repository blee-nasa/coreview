import React, { useEffect } from "react";

import { ROUTES, getEnv } from "@api";

import { ReactComponent } from "../ReactComponent";

type Path = string | { PATH: string };

interface LinkProps {
  to?: Path;
  href?: Path;
  src?: Path;
  url?: Path;
  text?: string;
  children?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

const ARIA_WARNING =
  "Warning: <Link /> has non-string children and no ariaLabel, which may cause accessibility issues. Please provide an ariaLabel prop describing the link destination.";
const TEXT_AND_CHILDREN_WARNING =
  "Warning: <Link /> was provided both a text prop and children. The text prop will be ignored.";

const normalizeUrl = (url: string) => {
  if (typeof url !== "string" || !url.length) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("/")
  ) {
    return url;
  }
  return `/${url}`;
};

export const Link = ({
  to,
  href,
  src,
  url,
  text,
  children,
  ariaLabel,
  className,
}: LinkProps) => {
  const combinedUrl = to || href || src || url || "";
  const linkUrl =
    typeof combinedUrl === "string" ? combinedUrl : combinedUrl.PATH;
  const linkText = children ? children : text ? text : linkUrl;

  const isValidUrl = !!linkUrl.length;
  const isExternal =
    isValidUrl &&
    (linkUrl.startsWith("http://") || linkUrl.startsWith("https://"));

  const isValidInternal =
    !isExternal &&
    Object.values(ROUTES).some(
      (route) => normalizeUrl(route.PATH) === normalizeUrl(linkUrl),
    );

  const resolvedHref = isExternal
    ? linkUrl
    : `${getEnv().relativeUrl}${normalizeUrl(linkUrl)}`;

  useEffect(() => {
    if (children && typeof children !== "string" && !ariaLabel) {
      console.warn(ARIA_WARNING);
    }
  }, [children, ariaLabel]);

  useEffect(() => {
    if (!!text && !!children) {
      console.warn(TEXT_AND_CHILDREN_WARNING);
    }
  }, [text, children]);

  useEffect(() => {
    if (isValidUrl && !isExternal && !isValidInternal) {
      console.warn(`Warning: <Link /> url not found in ROUTES — ${linkUrl}`);
    }
  }, [isValidUrl, isExternal, isValidInternal, linkUrl]);

  return (
    <ReactComponent tag="span">
      {isValidUrl ? (
        <a
          href={resolvedHref}
          className={className}
          aria-label={ariaLabel}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
        >
          {linkText}
        </a>
      ) : (
        <span className={className}>
          {linkText ? linkText : "[ Invalid Link ]"}
        </span>
      )}
    </ReactComponent>
  );
};
