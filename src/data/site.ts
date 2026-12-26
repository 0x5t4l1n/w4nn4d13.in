export const SITE = {
  name: 'w4nn4d13',
  url: 'https://w4nn4d13.in/',
  email: 'support@w4nn4d13.in',
  devEmail: 'support@0d4y.dev',
  replyNote:
    'Primary support is handled via support@w4nn4d13.in. Occasional replies may come from w4nn4d133@gmail.com.',
  blog: 'https://blog.w4nn4d13.in/',
  archive: 'https://blog.w4nn4d13.in/archive/',
  advisories: 'https://advisory.w4nn4d13.in/',
  github: 'https://github.com/w4nn4d13',
  feed: 'https://blog.w4nn4d13.in/rss.xml',
  clarityId: 'zyp3l6qm51',
  // Web3Forms forwards the contact form to the inbox this key was made for. The key is public by design.
  formEndpoint: 'https://api.web3forms.com/submit',
  formKey: '4270052f-e92d-42e8-b8f9-3aa13f92cd26',
} as const;

export const SUBJECTS = ['General', 'Project', 'Support', 'Content Removal'] as const;
export type Subject = (typeof SUBJECTS)[number];

// Shown above the message box when that subject is chosen.
export const HINTS: Partial<Record<Subject, string>> = {
  Project: 'Say what it is, who owns it, and what worries you most. A link helps. Leave out passwords and keys.',
  'Content Removal': 'Include the exact URL, the reason for removal, and proof of ownership if you are claiming copyright.',
};

const post = (slug: string) => `https://blog.w4nn4d13.in/posts/${slug}/`;

// Top of the stack first. Every entry has a public write-up on the blog.
export const LAYERS = [
  { id: 'interface', name: 'Interface', cve: 'CVE-2026-41575', bug: 'IP Reputation Checker ran typed-in scripts.', href: post('cve-2026-41575') },
  { id: 'parser', name: 'Parser', cve: 'CVE-2026-150447', bug: 'A field name could freeze parse-nested-form-data.', href: post('cve-2026-150447') },
  { id: 'login', name: 'Login', cve: 'CVE-2026-41037', bug: 'Quantum Networks router: no limit on login attempts.', href: post('cve-2026-41037') },
  { id: 'files', name: 'Files', cve: 'CVE-2026-117425', bug: 'On Windows, a backslash beat the MkDocs path check.', href: post('cve-2026-117425') },
  { id: 'shell', name: 'Shell', cve: 'CVE-2026-42290', bug: 'A filename could run commands in protobufjs-cli.', href: post('cve-2026-42290') },
  { id: 'device', name: 'Device', cve: 'CVE-2026-19412', bug: 'Shared credentials in a CP Plus router model.', href: post('CVE-2026-19412') },
] as const;

export type LayerId = (typeof LAYERS)[number]['id'];

export const RESEARCH = [
  { title: 'Local file inclusion in Bagisto, no login needed', meta: 'CVE-2026-9506', href: post('cve-2026-9506') },
  { title: 'Getting past an OTP limit with capital letters', meta: 'Article', href: post('otp-rate-limit-bypass-via-email-case-normalization') },
  { title: 'Attack paths in Active Directory', meta: 'Article', href: post('active-directory-attack-path-analysis') },
  { title: 'AI as an attack surface', meta: 'Article', href: post('AI-as-an-Attack-Surface') },
];

// Payloads copied from the published write-ups. `hit` is the part that does the damage.
export const POCS = [
  { before: 'legitimate', hit: '$(id > /tmp/pwned)', after: '.js', text: 'A file name that runs a command when protobufjs-cli builds it.', cve: 'CVE-2026-42290', href: post('cve-2026-42290') },
  { before: '.. include:: ', hit: '../../../', after: 'example.txt', text: 'One line of Markdown that reads a file outside its folder in mistune.', cve: 'CVE-2026-59924', href: post('cve-2026-59924') },
  { before: "echo '1.0.0'; ", hit: 'id > /tmp/rce-proof.txt', after: '', text: 'A version check in uniget that runs whatever is added to it.', cve: 'CVE-2026-45152', href: post('cve-2026-45152') },
];

// What can be sent in for testing. Each one points at published work of the same kind.
export const TESTS = [
  { title: 'Web applications', text: 'Logins, uploads, permissions, and every place a user can type.', proof: 'Bagisto, CVE-2026-9506', href: post('cve-2026-9506') },
  { title: 'Packages and libraries', text: 'The parsers, file paths and shell calls that other code trusts.', proof: 'protobufjs-cli, CVE-2026-42290', href: post('cve-2026-42290') },
  { title: 'Routers and devices', text: 'Admin panels, login limits and the passwords they ship with.', proof: 'CP Plus, CVE-2026-19412', href: post('CVE-2026-19412') },
];

// Products named in the published write-ups above.
export const PRODUCTS = ['Bagisto', 'MkDocs', 'mistune', 'protobufjs-cli', 'uniget', 'CP Plus', 'Quantum Networks', 'parse-nested-form-data', 'IP Reputation Checker'];

// CVE posts live on the blog, counted 25 December 2026. Update it when a new one goes up.
export const CVE_COUNT = 18;
