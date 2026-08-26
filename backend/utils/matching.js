/**
 * TRUE DROP - AI-assisted Donor-Recipient Matching Engine
 *
 * This module scores and ranks candidate donors against a blood request using
 * a weighted multi-factor model:
 *   1. Blood type compatibility (hard filter + compatibility weight)
 *   2. Geographic proximity (Haversine distance)
 *   3. Donor availability & recency of last donation (eligibility gap)
 *   4. Urgency of the request (boosts proximity weight for critical cases)
 *   5. Donor reliability rating (historical booking completion behaviour)
 *
 * The scoring is a transparent, explainable heuristic model (rather than a
 * black-box classifier) so matches can be audited - this mirrors how
 * production "AI-powered matching" systems are typically built when the
 * training data for a supervised model does not yet exist: a well-tuned
 * scoring function acts as the v1 "model" and its outputs/labels become the
 * training set for a future learned ranker.
 */

// Standard blood donation compatibility chart: donor -> recipients they can give to
const DONOR_COMPATIBILITY = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // universal donor
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'] // can only give to AB+
};

const MIN_DONATION_GAP_DAYS = 90; // whole-blood donors must wait ~90 days between donations
const EARTH_RADIUS_KM = 6371;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/** Haversine distance in km between two lat/lng points */
function distanceKm(lat1, lng1, lat2, lng2) {
  if ([lat1, lng1, lat2, lng2].some((v) => v === null || v === undefined || Number.isNaN(v))) {
    return null;
  }
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function isBloodCompatible(donorGroup, requestGroup) {
  return (DONOR_COMPATIBILITY[donorGroup] || []).includes(requestGroup);
}

function daysSince(date) {
  if (!date) return Infinity; // never donated -> fully eligible
  return (Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24);
}

function isDonorCurrentlyEligible(donor) {
  if (!donor.isDonor || !donor.isAvailable) return false;
  if (daysSince(donor.lastDonationDate) < MIN_DONATION_GAP_DAYS) return false;
  const flags = donor.medicalFlags || {};
  if (
    flags.hasChronicIllness ||
    flags.recentSurgery ||
    flags.recentTattooOrPiercing ||
    flags.isPregnantOrNursing ||
    flags.onBloodThinners
  ) {
    return false;
  }
  return true;
}

const URGENCY_DISTANCE_WEIGHT = {
  low: 0.6,
  medium: 0.8,
  high: 1.1,
  critical: 1.5
};

/**
 * Score a single donor against a request.
 * Returns null if the donor is not a viable candidate at all.
 */
function scoreDonor(donor, request) {
  if (!isBloodCompatible(donor.bloodGroup, request.bloodGroup)) return null;
  if (!isDonorCurrentlyEligible(donor)) return null;

  let score = 50; // base score for compatible + eligible donor

  // Exact blood type match gets a bonus (fresher stock management, simpler logistics)
  if (donor.bloodGroup === request.bloodGroup) score += 10;
  // Universal donor bonus
  if (donor.bloodGroup === 'O-') score += 5;

  // Proximity scoring
  const dist = distanceKm(
    donor.location?.lat,
    donor.location?.lng,
    request.hospital?.lat,
    request.hospital?.lng
  );
  let distanceScore = 0;
  if (dist !== null) {
    const weight = URGENCY_DISTANCE_WEIGHT[request.urgency] || 0.8;
    // Closer donors score higher; decays smoothly, floor at 0
    distanceScore = Math.max(0, 30 - dist * 0.5) * weight;
    score += distanceScore;
  } else {
    score += 8; // unknown distance - neutral-ish credit so donor still surfaces
  }

  // Recency of last donation -> "well-rested" donors score slightly higher
  const gapDays = daysSince(donor.lastDonationDate);
  if (gapDays !== Infinity) {
    const recencyBonus = Math.min(10, (gapDays - MIN_DONATION_GAP_DAYS) / 30);
    score += Math.max(0, recencyBonus);
  } else {
    score += 3; // first-time donor small bonus to encourage onboarding
  }

  // Reliability rating (0-5) contributes up to 10 points
  score += ((donor.rating ?? 5) / 5) * 10;

  return {
    donorId: donor._id,
    score: Math.round(score * 100) / 100,
    distanceKm: dist !== null ? Math.round(dist * 10) / 10 : null
  };
}

/**
 * Rank all candidate donors for a request, best match first.
 * @param {Array} donors - array of donor user documents (plain objects or mongoose docs)
 * @param {Object} request - blood request document
 * @param {Number} limit - max donors to return
 */
function matchDonorsToRequest(donors, request, limit = 20) {
  const scored = donors
    .map((donor) => {
      const result = scoreDonor(donor, request);
      return result ? { ...result, donor } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit);
}

module.exports = {
  DONOR_COMPATIBILITY,
  MIN_DONATION_GAP_DAYS,
  distanceKm,
  isBloodCompatible,
  isDonorCurrentlyEligible,
  scoreDonor,
  matchDonorsToRequest
};
