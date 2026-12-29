import type { ReactNode } from "react";
import Link from "next/link";
import type { FigureId } from "@/components/marketing/figures";

export type Post = {
  slug: string;
  title: string;
  summary: string;
  topic: "Choosing" | "Applying" | "Money";
  date: string;
  minutes: number;
  figure: FigureId;
  sources: { label: string; href: string }[];
  body: ReactNode;
};

const DATE = "2026-12-27";

export const posts: Post[] = [
  {
    slug: "build-a-shortlist",
    title: "How to turn twenty universities into three",
    summary:
      "A long list feels productive but doesn't get you admitted anywhere. Cut it in two passes, in this order.",
    topic: "Choosing",
    date: DATE,
    minutes: 3,
    figure: "shortlist",
    sources: [],
    body: (
      <>
        <p>
          Most people start by saving everything that looks good. That&apos;s
          fine for an afternoon. The trouble starts when the list never gets
          shorter, and every application gets a twentieth of your attention.
        </p>
        <h2>First pass: remove what you can&apos;t use</h2>
        <p>
          Start with facts that rule a program out, because they take minutes to
          check and no amount of enthusiasm changes them.
        </p>
        <ul>
          <li>
            <strong>Entry requirements.</strong> Do you have the grades,
            subjects and language score it asks for, or a realistic date for
            getting them?
          </li>
          <li>
            <strong>Total cost.</strong> Work out the whole degree, not one
            year. <Link href="/blog/compare-tuition">Here&apos;s how</Link>.
          </li>
          <li>
            <strong>Timing.</strong> Can you still meet the deadline with your
            documents ready?
          </li>
        </ul>
        <p>
          If the answer to any of these is a clear no, take it off. Going from
          twenty to eight here is normal.
        </p>
        <h2>Second pass: read the modules</h2>
        <p>
          Two programs with the same name can teach very different things. Open
          the module list and look at the last year, where programs differ most.
          Ask yourself which modules you would choose if nobody were grading
          you.
        </p>
        <p>
          Then read the reviews for the ordinary details, such as how teaching
          is organised, how quickly staff reply and what living there costs.
        </p>
        <h2>Then compare the last few side by side</h2>
        <p>
          UniFy compares up to three universities at once. By this point
          you&apos;ve removed the ones that don&apos;t fit, so the comparison is
          about preference. If two are still level, message both with the same
          question and see which answer helps you more.
        </p>
        <h2>Keep some range</h2>
        <p>
          Don&apos;t let all your final choices be equally hard to get into.
          Include at least one where you comfortably meet the requirements and
          would be happy to go. If you wouldn&apos;t accept the offer, it
          isn&apos;t a backup.
        </p>
      </>
    ),
  },
  {
    slug: "uk-student-visa-money",
    title: "UK student visa: how much money you need to show",
    summary:
      "The monthly figures for London and everywhere else, and the 28-day rule that trips people up.",
    topic: "Money",
    date: DATE,
    minutes: 3,
    figure: "uk-money",
    sources: [
      {
        label: "GOV.UK: Student visa, money you need",
        href: "https://www.gov.uk/student-visa/money",
      },
      {
        label: "GOV.UK: Student visa",
        href: "https://www.gov.uk/student-visa",
      },
    ],
    body: (
      <>
        <p>
          For a UK Student visa you need enough money for your course fees and
          for living costs. Some applicants don&apos;t have to prove it, so
          check the official page for your nationality and situation first.
        </p>
        <h2>The two amounts</h2>
        <p>
          <strong>Course fees</strong> for one academic year, up to nine months.
          The figure is on your Confirmation of Acceptance for Studies, the CAS
          your university gives you.
        </p>
        <p>
          <strong>Living costs</strong>, which depend on where you study:
        </p>
        <table>
          <thead>
            <tr>
              <th>Where</th>
              <th>Each month</th>
              <th>For 9 months</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>In London</td>
              <td>£1,570</td>
              <td>£14,130</td>
            </tr>
            <tr>
              <td>Outside London</td>
              <td>£1,203</td>
              <td>£10,827</td>
            </tr>
          </tbody>
        </table>
        <p>
          London here means the City of London and the 32 London boroughs, so
          check which side of the line your campus is on.
        </p>
        <h2>The 28-day rule</h2>
        <p>
          The money has to be there for at least 28 days in a row. The last of
          those 28 days must fall within 31 days of the date you apply.
        </p>
        <p>
          In practice, if your balance drops below the total for even one day,
          the count starts again. Put the full amount in early, leave it alone,
          and pay for flights and deposits from somewhere else.
        </p>
        <h2>When to apply</h2>
        <p>
          From outside the UK, the earliest is six months before your course
          starts, and a decision usually takes three weeks. The visa costs £558,
          separate from the money you need to show.
        </p>
      </>
    ),
  },
  {
    slug: "ucas-personal-statement",
    title: "The UCAS personal statement is now three questions",
    summary:
      "What each question asks for, how the 4,000 characters are shared, and how to avoid saying the same thing twice.",
    topic: "Applying",
    date: DATE,
    minutes: 3,
    figure: "ucas",
    sources: [
      {
        label: "UCAS: How to write your personal statement",
        href: "https://www.ucas.com/applying/applying-to-university/writing-your-personal-statement/how-to-write-your-personal-statement",
      },
    ],
    body: (
      <>
        <p>
          If an older friend or a website shows you a personal statement written
          as one long essay, that&apos;s the previous format. UCAS now asks
          three separate questions.
        </p>
        <h2>The three questions</h2>
        <ol>
          <li>Why do you want to study this course or subject?</li>
          <li>
            How have your qualifications and studies helped you to prepare for
            this course or subject?
          </li>
          <li>
            What else have you done to prepare outside of education, and why are
            these experiences useful?
          </li>
        </ol>
        <p>
          You have 4,000 characters in total, counting spaces, and each answer
          needs at least 350. How you divide the rest is up to you.
        </p>
        <h2>Give each answer its own job</h2>
        <p>
          <strong>Question 1 is about the subject.</strong> Name something
          specific that interests you, such as a problem, a book or an
          experiment, and what it made you want to find out. Childhood dreams
          use up characters without telling anyone much.
        </p>
        <p>
          <strong>Question 2 is about evidence.</strong> Don&apos;t list your
          grades, which are elsewhere in the application. Choose two or three
          things you studied and say what they taught you to do.
        </p>
        <p>
          <strong>Question 3 is about everything else.</strong> Work, caring for
          family, projects and volunteering all count. The second half of the
          question matters most: say why it&apos;s useful for this course.
        </p>
        <h2>Before you submit</h2>
        <p>
          Read the three answers together. If the same example appears twice,
          keep it where it does the most work. Then read them aloud, because
          you&apos;ll hear the sentences that don&apos;t sound like you.
        </p>
      </>
    ),
  },
  {
    slug: "compare-tuition",
    title: "The cheaper degree isn't always the one with lower fees",
    summary:
      "Length, currency and living costs can turn a comparison around. A quick way to put two programs on equal terms.",
    topic: "Money",
    date: DATE,
    minutes: 3,
    figure: "tuition",
    sources: [],
    body: (
      <>
        <p>
          Say program A costs 15,000 a year and program B costs 18,000 a year. A
          looks cheaper. But A takes four years and B takes three, so A costs
          60,000 and B costs 54,000. You would also pay for one less year of
          rent.
        </p>
        <h2>1. Multiply by the length</h2>
        <p>
          Check whether a price is per year or for the whole program, then work
          out the full amount for both. Every program on UniFy lists its length
          in months.
        </p>
        <h2>2. Use one currency</h2>
        <p>
          Universities publish fees in different currencies. Convert everything
          to the currency your money is actually in, on the same day. Then add a
          margin, because you&apos;ll be paying for several years and the rate
          will move.
        </p>
        <h2>3. Add the cost of living there</h2>
        <p>
          Rent, food, insurance and transport can cost more than tuition. If the
          country publishes the amount you must show for a visa, use it as a
          starting figure. We&apos;ve written up the{" "}
          <Link href="/blog/uk-student-visa-money">UK</Link> and{" "}
          <Link href="/blog/canada-study-permit-funds">Canada</Link> amounts.
        </p>
        <h2>4. Subtract only what you&apos;ve been offered</h2>
        <p>
          A scholarship you might get is not a discount yet. Compare the full
          price first, then work out a second figure with funding. If the plan
          only works with the second figure, you know what you need to secure
          before you accept.
        </p>
      </>
    ),
  },
  {
    slug: "canada-study-permit-funds",
    title: "Canada study permit: the proof of funds amounts",
    summary:
      "What Canada asks you to show for living costs, by family size, and what has to be added on top.",
    topic: "Money",
    date: DATE,
    minutes: 2,
    figure: "canada-funds",
    sources: [
      {
        label: "Government of Canada: Proof of financial support",
        href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html",
      },
      {
        label: "Government of Canada: Provincial attestation letter",
        href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/provincial-attestation-letter.html",
      },
    ],
    body: (
      <>
        <p>
          To get a study permit you have to prove you can pay for your studies
          without working in Canada. These amounts apply to applications made on
          or after 1 September 2026, outside Quebec.
        </p>
        <h2>Living costs for one year</h2>
        <table>
          <thead>
            <tr>
              <th>People, including you</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>CAN$23,448</td>
            </tr>
            <tr>
              <td>2</td>
              <td>CAN$29,192</td>
            </tr>
            <tr>
              <td>3</td>
              <td>CAN$35,888</td>
            </tr>
            <tr>
              <td>4</td>
              <td>CAN$43,572</td>
            </tr>
          </tbody>
        </table>
        <h2>What to add</h2>
        <p>
          That covers living costs only. You also need your first year of
          tuition and the cost of travelling to and from Canada. If your program
          is longer than a year, you have to explain how you&apos;ll pay for the
          rest.
        </p>
        <h2>Two more things to check</h2>
        <p>
          <strong>Attestation letter.</strong> Many applicants also need a
          provincial or territorial attestation letter, called a PAL or TAL.
          There are exemptions, including master&apos;s and doctoral programs at
          public institutions since 1 January 2026.
        </p>
        <p>
          <strong>Quebec.</strong> The province sets its own living-cost amount,
          and most students need a Quebec Acceptance Certificate, the CAQ.
        </p>
      </>
    ),
  },
  {
    slug: "japan-eju-and-mext",
    title: "Studying in Japan: the EJU exam and the MEXT scholarship",
    summary:
      "Two names you'll meet early. What each one is, who it's for, and the months that matter.",
    topic: "Applying",
    date: DATE,
    minutes: 3,
    figure: "japan-calendar",
    sources: [
      {
        label: "Study in Japan: Examinations",
        href: "https://www.studyinjapan.go.jp/en/planning/examination/",
      },
      {
        label: "Study in Japan: MEXT scholarships",
        href: "https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/",
      },
    ],
    body: (
      <>
        <h2>EJU: an entrance exam</h2>
        <p>
          The EJU is for international students who want to enrol at a Japanese
          university, mainly for undergraduate study. It tests subjects such as
          science, mathematics, and Japan and the world. According to Study in
          Japan, 479 universities ask for a score.
        </p>
        <p>It runs twice a year:</p>
        <ul>
          <li>
            <strong>June session:</strong> apply in February or March.
          </li>
          <li>
            <strong>November session:</strong> apply in July.
          </li>
        </ul>
        <p>
          Scores stay valid for two years, so you can sit the exam early and
          still use the result. Check each university&apos;s own page, because
          they decide which subjects they want.
        </p>
        <h2>MEXT: a government scholarship</h2>
        <p>
          MEXT is Japan&apos;s education ministry. With its undergraduate
          scholarship you don&apos;t pay tuition, your flights are covered, and
          you get a monthly allowance, listed as ¥117,000 when we checked.
          Through an embassy it lasts five years, including Japanese language
          training, or seven for subjects such as medicine.
        </p>
        <p>
          Undergraduate applicants must be under 25 and have completed 12 years
          of school. You apply through a Japanese embassy or through a
          university.
        </p>
        <h2>Which comes first?</h2>
        <p>
          They&apos;re separate. The EJU helps you get admitted, and MEXT helps
          you pay. Start by listing the universities you want, see which ask for
          the EJU, and count back from the February or July application window.
        </p>
      </>
    ),
  },
];

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export function formatPostDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
