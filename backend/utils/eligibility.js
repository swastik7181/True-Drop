/**
 * TRUE DROP - Donor eligibility rule engine.
 * Based on commonly used whole-blood donation screening criteria.
 * (Simplified for demo purposes - not a substitute for medical screening.)
 */

const MIN_AGE = 18;
const MAX_AGE = 65;
const MIN_WEIGHT_KG = 50;
const MIN_DONATION_GAP_DAYS = 90;

function checkEligibility(profile) {
  const reasons = [];

  if (profile.age === undefined || profile.age === null) {
    reasons.push('Age is required to determine eligibility.');
  } else {
    if (profile.age < MIN_AGE) reasons.push(`Minimum donor age is ${MIN_AGE} years.`);
    if (profile.age > MAX_AGE) reasons.push(`Maximum donor age is ${MAX_AGE} years.`);
  }

  if (profile.weightKg === undefined || profile.weightKg === null) {
    reasons.push('Weight is required to determine eligibility.');
  } else if (profile.weightKg < MIN_WEIGHT_KG) {
    reasons.push(`Minimum donor weight is ${MIN_WEIGHT_KG} kg.`);
  }

  if (profile.lastDonationDate) {
    const gapDays = (Date.now() - new Date(profile.lastDonationDate).getTime()) / 86400000;
    if (gapDays < MIN_DONATION_GAP_DAYS) {
      reasons.push(
        `Must wait at least ${MIN_DONATION_GAP_DAYS} days between donations (${Math.ceil(
          MIN_DONATION_GAP_DAYS - gapDays
        )} days remaining).`
      );
    }
  }

  const flags = profile.medicalFlags || {};
  if (flags.hasChronicIllness) reasons.push('Chronic illness reported - requires medical clearance.');
  if (flags.recentSurgery) reasons.push('Recent surgery - requires medical clearance.');
  if (flags.recentTattooOrPiercing) reasons.push('Recent tattoo/piercing - typical deferral period applies.');
  if (flags.isPregnantOrNursing) reasons.push('Pregnancy/nursing - donation deferred.');
  if (flags.onBloodThinners) reasons.push('Currently on blood thinners - requires medical clearance.');

  return {
    eligible: reasons.length === 0,
    reasons
  };
}

module.exports = { checkEligibility, MIN_AGE, MAX_AGE, MIN_WEIGHT_KG, MIN_DONATION_GAP_DAYS };
