import { Helmet } from "react-helmet-async";
import PropTypes from "prop-types";
import { useLocation } from "react-router-dom";
import useContent from "../hooks/useContent";
import { siteUrl } from "../data/generic-data";
import { navLinks } from "../data/nav-links";

// The tags that change from page to page. They replace those marked data-rh in index.html, so a page never has two of one.
// The build writes the same ones, and the social previews, into each page's own HTML file (vite.config.js).
export default function Helmet_SEO({ heading, description }) {
  const { devName } = useContent("settings");
  const { pathname } = useLocation();
  const page = navLinks.find(({ path }) => path === pathname);

  return (
    <Helmet>
      <title>{page?.title ?? `${devName} - ${heading}`}</title>
      <meta name="description" content={description ?? page?.description ?? navLinks[0].description} />
      {/* Always the public address, so a deploy preview or another domain never claims to be the original page */}
      <link rel="canonical" href={`${siteUrl}${pathname}`} />
    </Helmet>
  );
}

Helmet_SEO.propTypes = {
  heading: PropTypes.string.isRequired,
  description: PropTypes.string, // a project's own, instead of the page's in nav-links
};
