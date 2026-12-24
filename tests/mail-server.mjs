import { createServer } from 'node:http';

/** Stands in for the email service: keeps what it receives and hands it back to the tests. */
const emails = [];

createServer(async (request, response) => {
  if (request.method === 'GET') return response.end(JSON.stringify(emails));
  let body = '';
  for await (const chunk of request) body += chunk;
  const email = JSON.parse(body);
  // A request from someone called "Avaria" makes the service break.
  if (email.subject.includes('Avaria')) return response.writeHead(500).end('broken on purpose');
  emails.push(email);
  response.end(JSON.stringify({ id: String(emails.length) }));
}).listen(Number(process.argv[2]));
