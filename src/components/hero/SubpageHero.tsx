import type { ReactNode } from "react";
import type { CircuitHero } from "../../lib/content-types";
import PageHero, { HeroRailIntro, type HeroPerson } from "./PageHero";
import { RailLayout, RailSection } from "./Rail";

/**
 * The circuit hero for Courses, AI Lab, Blog and Portfolio. Desktop: the hero with the
 * page's card on the line. Phones/tablets: the hero, then a short rail with
 * the buttons, proof line and the card as step 01 (context file §10).
 * Without circuit words in Sanity it falls back to a plain h1, so the page
 * always has its heading.
 */
export default function SubpageHero({
  id,
  circuit,
  person,
  card,
  fallbackTitle,
}: {
  id: string;
  circuit?: CircuitHero;
  person: HeroPerson;
  card?: ReactNode;
  fallbackTitle?: string;
}) {
  if (!circuit?.headline) {
    return (
      <header className="max-w-[1280px] mx-auto px-5 sm:px-10 pt-6">
        <h1 className="m-0 text-[40px] leading-[44px] font-semibold tracking-[-0.035em]">{fallbackTitle}</h1>
      </header>
    );
  }
  return (
    <>
      <PageHero id={id} circuit={circuit} person={person} card={card} />
      <div className="ch-mobile">
        <RailLayout>
          <HeroRailIntro circuit={circuit} />
          {card && (
            <RailSection id={`${id}-step`} n={1} label={circuit.mobileStepEyebrow ?? ""} end>
              {circuit.mobileStepTitle && <h2 className="ch-rsec-title">{circuit.mobileStepTitle}</h2>}
              {card}
            </RailSection>
          )}
        </RailLayout>
      </div>
    </>
  );
}
