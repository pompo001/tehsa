import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/content";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: [
    { title: "Privacy policy | TEHSA MUHAS" },
    { name: "description", content: "How TEHSA MUHAS uses membership information, protects its private member list and handles website data." },
    { property: "og:title", content: "TEHSA MUHAS privacy policy" },
    { property: "og:description", content: "Information about membership data, privacy and website services." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const heading = "font-display text-2xl text-foreground";
  const link = "text-sky underline underline-offset-4";
  return <>
    <PageIntro eyebrow="Your information" title="Privacy policy" description="How Tanzania Environmental Health Students Association (TEHSA) at MUHAS handles information on this website." />
    <article className="page-shell py-10"><div className="surface-card mx-auto max-w-3xl space-y-8 p-6 text-sm leading-7 text-muted-foreground sm:p-10">
      <p>Last updated: 19 December 2026. This policy covers the TEHSA website and membership portal.</p>
      <section><h2 className={heading}>Information you provide</h2><p className="mt-3">When you apply for membership, we collect your full name, registration number, email address, phone number, year of study and account password. We also store your membership approval status and assigned roles. Passwords are handled by the sign-in service, not shown in the admin member list. The website stores likes and comments you submit. Leadership names, positions and photos added by admins are intended for public display.</p></section>
      <section><h2 className={heading}>How we use it</h2><p className="mt-3">We use membership details to process applications, manage access to the member portal, maintain the association’s member records and support account recovery. Likes and comments support member discussions. Admins review applications and moderate comments; super admins manage admin rights.</p></section>
      <section><h2 className={heading}>Who can see your information</h2><p className="mt-3">The full member list is private and available only to authorized admins. Public pages show only the total approved member count, not members’ registration numbers, emails or phone numbers. Comments and likes are available within the approved-member portal, subject to moderation. Public news, events, opportunities, banners and active leadership profiles can be seen without signing in.</p></section>
      <section><h2 className={heading}>Hosting and sign-in</h2><p className="mt-3">Lovable Cloud hosts the website’s stored membership records and content, handles sign-in and account recovery, and stores leadership photos. Your browser stores sign-in session information so you can stay signed in; signing out clears the session. Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p></section>
      <section><h2 className={heading}>Website analytics</h2><p className="mt-3">Lovable’s analytics uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. Lovable collects this data for us. <a className={link} href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">Lovable’s privacy policy</a> explains how it handles it.</p><p className="mt-3">It records pages visited, where visitors came from, country, browser, operating system and device type, time on the site, page loading speed, errors, and clicks on buttons and links. Detailed data is kept for 90 days and daily summaries for a year.</p><p className="mt-3">We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn’t identify you.</p></section>
      <section><h2 className={heading}>Fonts, Instagram and external links</h2><p className="mt-3">This site loads fonts from Google Fonts. Google receives your IP address and request information, including browser information and the referring page, to serve those files. Its Fonts service does not set or log cookies. See <a className={link} href="https://developers.google.com/fonts/faq/privacy" target="_blank" rel="noreferrer">Google Fonts privacy information</a>.</p><p className="mt-3">When an admin adds an Instagram embed, it loads content directly from Instagram. Your browser connects to Meta, which may use cookies and similar device-storage technologies under its own policies. See <a className={link} href="https://privacycenter.instagram.com/policies/cookies/" target="_blank" rel="noreferrer">Meta’s Cookies Policy</a> and <a className={link} href="https://privacycenter.instagram.com/policy/" target="_blank" rel="noreferrer">Meta’s Privacy Policy</a>. Links to opportunities and other external sites are governed by those sites’ own policies.</p></section>
      <section><h2 className={heading}>Your requests and questions</h2><p className="mt-3">To ask about your information, request a correction or deletion, or discuss how long membership records are kept, email <a className={link} href="mailto:tehsamuhas1@gmail.com">tehsamuhas1@gmail.com</a>. TEHSA will review your request, verify your identity where necessary, and explain any records it needs to retain. Do not send your password by email.</p></section>
      <section><h2 className={heading}>Changes to this policy</h2><p className="mt-3">We will update this page when the website’s information practices change. Check the date above for the latest revision.</p></section>
    </div></article>
  </>;
}