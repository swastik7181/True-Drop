/**
 * TRUE DROP - Rule-based interactive assistant ("chatbot support").
 *
 * Intent-matching bot that answers common donor/recipient questions and can
 * be swapped later for an LLM-backed endpoint without changing the API
 * contract (input: message + optional context, output: reply + suggestions).
 */

const { MIN_AGE, MAX_AGE, MIN_WEIGHT_KG, MIN_DONATION_GAP_DAYS } = require('./eligibility');

const INTENTS = [
  {
    name: 'greeting',
    patterns: [/^hi\b/i, /^hello\b/i, /^hey\b/i, /good (morning|afternoon|evening)/i],
    reply: () =>
      "Hi! I'm the TRUE DROP assistant. I can help with donation eligibility, finding blood requests near you, booking a donation slot, or tracking your request status. What do you need?"
  },
  {
    name: 'eligibility',
    patterns: [/eligib/i, /can i donate/i, /who can donate/i, /requirements? to donate/i],
    reply: () =>
      `To donate blood you generally need to be ${MIN_AGE}-${MAX_AGE} years old, weigh at least ${MIN_WEIGHT_KG}kg, and wait at least ${MIN_DONATION_GAP_DAYS} days since your last donation. Use the Eligibility Checker on your dashboard for a personalized result.`
  },
  {
    name: 'blood_types',
    patterns: [/blood type/i, /compatib/i, /universal donor/i, /which blood/i],
    reply: () =>
      'O- is the universal donor (can give to any blood type) and AB+ is the universal recipient (can receive from any type). Each type has a specific compatibility chart - check the Request Blood page for compatible options for your case.'
  },
  {
    name: 'urgent_request',
    patterns: [/urgent/i, /emergency/i, /need blood (now|urgently)/i, /critical/i],
    reply: () =>
      'For urgent needs, submit a blood request and mark urgency as "critical" - this immediately notifies the highest-scoring matched donors nearby in real time. If this is a medical emergency, please also contact your hospital or emergency services directly.'
  },
  {
    name: 'how_to_donate',
    patterns: [/how (do|can) i donate/i, /donate blood/i, /become a donor/i],
    reply: () =>
      'Register as a donor, complete your profile (blood group, weight, age, location), then either respond to a nearby request or wait to be matched. Once matched, you can book a donation slot from your dashboard.'
  },
  {
    name: 'request_status',
    patterns: [/status of my request/i, /track my request/i, /where is my request/i],
    reply: () =>
      'You can track real-time status (open, partially fulfilled, fulfilled) and matched donor notifications from the "My Requests" section of your dashboard.'
  },
  {
    name: 'booking',
    patterns: [/book/i, /schedule/i, /appointment/i],
    reply: () =>
      'You can book a donation slot from a matched request in your dashboard - pick a date, time, and donation center, and you will get a confirmation notification.'
  },
  {
    name: 'thanks',
    patterns: [/thank/i, /thanks/i, /appreciate/i],
    reply: () => "You're welcome! Every donation can save up to three lives. Anything else I can help with?"
  }
];

const FALLBACK =
  "I didn't quite catch that. You can ask me about donor eligibility, blood type compatibility, how to donate, booking a slot, or tracking a request.";

function getChatReply(message = '') {
  const trimmed = String(message).trim();
  for (const intent of INTENTS) {
    if (intent.patterns.some((p) => p.test(trimmed))) {
      return { intent: intent.name, reply: intent.reply() };
    }
  }
  return { intent: 'fallback', reply: FALLBACK };
}

module.exports = { getChatReply, INTENTS };
