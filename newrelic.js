'use strict'

/**
 * New Relic configuration file
 * Make sure NEW_RELIC_LICENSE_KEY is set in your environment variables
 */

exports.config = {
  app_name: ['Leaderboard-System'],

  // License key from environment variable
  license_key: process.env.NEW_RELIC_LICENSE_KEY,

  logging: {
    level: 'info',
  },

  allow_all_headers: true,

  application_logging: {
    forwarding: {
      enabled: true,
    },
  },

  distributed_tracing: {
    enabled: true,
  },

  transaction_tracer: {
    enabled: true,
  },

  error_collector: {
    enabled: true,
  },
}