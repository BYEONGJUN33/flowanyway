import { notFound } from "next/navigation";

/**
 * This page never renders anything a link could navigate to, so there is
 * nothing for instant-navigation validation to check.
 */
export const instant = false;

/**
 * Catches every URL no other page matches, so an unknown address shows the
 * translated 404 page inside the site layout instead of the framework default.
 */
export default function UnknownPage() {
  notFound();
}
