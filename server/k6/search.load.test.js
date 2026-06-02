import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,
  duration: '60s',
  thresholds: {
    http_req_duration: ['p(95)<300'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const params = [
    '/api/v1/jobs/search',
    '/api/v1/jobs/search?location=Auckland',
    '/api/v1/jobs/search?visaFilter=WORK_VISA&location=Auckland',
    '/api/v1/jobs/search?keyword=developer&page=1',
  ];

  const url = `http://localhost:5000${params[Math.floor(Math.random() * params.length)]}`;
  const res = http.get(url);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'has jobs array': (r) => JSON.parse(r.body).data.jobs !== undefined,
    'response time < 300ms': (r) => r.timings.duration < 300,
  });

  sleep(0.1);
}
