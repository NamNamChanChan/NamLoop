import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Legal",
  description:
    "Terms of use and legal disclaimers for NamLoop — a testing tool for developers and marketers — including the commercial-use disclaimer, YouTube non-affiliation notice, and 'as is' warranty disclaimer.",
};

const LAST_UPDATED = "June 29, 2026";

const INTRO = `By accessing or using NamLoop ("the Service"), you agree to these Terms. If you do not agree to them, please do not use the Service.`;

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "1. What NamLoop does",
    body: [
      `NamLoop is a free tool that plays publicly available YouTube videos on repeat using YouTube's official embedded player (the YouTube IFrame Player API). NamLoop does not host, store, download, record, modify, or distribute any video or audio content — all content is streamed directly by YouTube.`,
    ],
  },
  {
    heading: "2. Intended use",
    body: [
      `NamLoop is intended as a testing and evaluation tool rather than a personal entertainment service. Typical intended uses include developers testing how YouTube videos load, play, and loop within their own viewers, players, or embedded integrations; and marketers and content creators previewing and testing their own promotional or marketing videos on repeat.`,
      `Any other use is undertaken at your own discretion and remains subject to these Terms.`,
    ],
  },
  {
    heading: "3. No affiliation with YouTube",
    body: [
      `NamLoop is an independent project. It is not affiliated with, endorsed by, sponsored by, or in any way officially connected to YouTube, Google LLC, or any of their subsidiaries or affiliates. "YouTube" and all related names, marks, and logos are trademarks of their respective owners.`,
      `Your use of any YouTube content through the Service is also governed by the YouTube Terms of Service. You are responsible for reviewing and complying with them.`,
    ],
  },
  {
    heading: "4. Acceptable use and your responsibility",
    body: [
      `You are solely responsible for the videos you choose to play and for how you use the Service. You agree to use the Service only for lawful purposes and in compliance with the YouTube Terms of Service, all applicable copyright laws, and all other applicable laws and regulations.`,
      `You must not use the Service to infringe the rights of any content owner or to circumvent any technical or contractual restriction imposed by YouTube or a rights holder.`,
    ],
  },
  {
    heading: "5. Commercial use",
    body: [
      `NamLoop grants you no rights whatsoever in the underlying video content, which remains the property of its respective owners. Where you use the Service to test, preview, or evaluate content — including marketers testing their own promotional videos or developers testing their own integrations — you are responsible for ensuring you hold all necessary rights, licenses, and permissions for that content.`,
      `We are not responsible or liable for any commercial use of the Service, or of any content accessed, played, or looped through it. Any such commercial use is undertaken entirely at your own risk and is your sole responsibility — including obtaining any licenses, permissions, or clearances required from the relevant content owners, YouTube, or any other party.`,
    ],
  },
  {
    heading: "6. Disclaimer of warranties",
    body: [
      `The Service is provided "as is" and "as available", without warranties of any kind, whether express or implied, including but not limited to the implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Service will be uninterrupted, timely, secure, or error-free, or that any particular video will be available or playable.`,
    ],
  },
  {
    heading: "7. Limitation of liability",
    body: [
      `To the fullest extent permitted by law, NamLoop and its operator shall not be liable for any direct, indirect, incidental, consequential, special, or punitive damages arising out of or in connection with your use of — or inability to use — the Service, or any content accessed through it, even if advised of the possibility of such damages.`,
    ],
  },
  {
    heading: "8. Privacy",
    body: [
      `NamLoop does not require an account and does not collect personal information. Your loop settings (video, A-B markers, speed, and queue) are stored only in the page URL and in your browser.`,
      `The embedded YouTube player may set cookies and collect data in accordance with Google's Privacy Policy, over which NamLoop has no control.`,
    ],
  },
  {
    heading: "9. Changes to these Terms",
    body: [
      `We may update these Terms from time to time. Any changes take effect when posted on this page, and your continued use of the Service after that constitutes acceptance of the revised Terms.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Terms &amp; Legal</h1>
      <p className="mt-1 text-sm text-muted">Last updated: {LAST_UPDATED}</p>

      <p className="mt-6 leading-relaxed">{INTRO}</p>

      <div className="mt-8 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-semibold">{section.heading}</h2>
            {section.body.map((paragraph, i) => (
              <p
                key={`${section.heading}-${i}`}
                className="mt-2 text-sm leading-relaxed text-muted"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
