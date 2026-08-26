const BloodRequest = require('../models/BloodRequest');
const User = require('../models/User');
const { forecastDemand, demandByBloodGroup, supplyByBloodGroup } = require('../utils/analytics');

async function getDashboardAnalytics(req, res, next) {
  try {
    const [requests, donors] = await Promise.all([
      BloodRequest.find({}, 'bloodGroup unitsNeeded unitsFulfilled status urgency createdAt').lean(),
      User.find({}, 'bloodGroup isDonor isAvailable').lean()
    ]);

    const forecast = forecastDemand(requests, { historyDays: 30, horizonDays: 7 });
    const demand = demandByBloodGroup(requests);
    const supply = supplyByBloodGroup(donors);

    const totals = {
      totalRequests: requests.length,
      openRequests: requests.filter((r) => r.status === 'open' || r.status === 'partially_fulfilled').length,
      fulfilledRequests: requests.filter((r) => r.status === 'fulfilled').length,
      criticalRequests: requests.filter((r) => r.urgency === 'critical' && r.status !== 'fulfilled').length,
      totalDonors: donors.filter((d) => d.isDonor).length,
      availableDonors: donors.filter((d) => d.isDonor && d.isAvailable).length
    };

    res.json({ totals, demand, supply, forecast });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboardAnalytics };
