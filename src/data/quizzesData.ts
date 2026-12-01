import { QuizQuestion } from '../types';

export const QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // CHAPTER 1: Scale From Zero To Millions Of Users
  // =========================================================================
  {
    id: 'q1-1',
    chapterId: 1,
    topic: 'Stateless Web Tier',
    question: 'Why is it critical to make web servers completely stateless when scaling from zero to millions of users?',
    options: [
      'Stateless servers consume zero memory and require no CPU.',
      'Stateless servers allow any server behind a load balancer to process any request without session affinity (sticky sessions).',
      'Stateless servers guarantee that database write locks are never needed.',
      'Stateless servers eliminate the need for an API gateway.'
    ],
    correctIndex: 1,
    explanation: 'When web servers are stateless, session data is externalized into an in-memory cache (like Redis). Any web server can service any incoming request, enabling seamless auto-scaling and zero-downtime rolling deploys.',
    difficulty: 'Easy'
  },
  {
    id: 'q1-2',
    chapterId: 1,
    topic: 'Database Replication',
    question: 'In a Master-Slave (Primary-Replica) database setup, what is the primary purpose of Read Replicas?',
    options: [
      'To execute distributed two-phase commit write transactions.',
      'To offload read queries from the Master database, scaling overall read throughput.',
      'To act as a warm Redis cache layer.',
      'To automatically shard user data across different geographic regions.'
    ],
    correctIndex: 1,
    explanation: 'Since most web applications have high read-to-write ratios (e.g. 10:1 or 100:1), read replicas offload read queries from the single Master write database.',
    difficulty: 'Easy'
  },
  {
    id: 'q1-3',
    chapterId: 1,
    topic: 'Multi-Tier Caching & CDN',
    question: 'What problem does a Content Delivery Network (CDN) solve first in the request lifecycle?',
    options: [
      'It replaces relational database sharding for write-heavy workloads.',
      'It caches static assets (images, CSS, JS, video segments) at geographically close edge PoPs, cutting latency and origin load.',
      'It executes ACID transactions closer to the user browser.',
      'It guarantees zero replication lag between database shards.'
    ],
    correctIndex: 1,
    explanation: 'Geo-DNS routes users to the nearest CDN edge location where static assets are served in sub-20ms without hitting your origin servers.',
    difficulty: 'Medium'
  },
  {
    id: 'q1-4',
    chapterId: 1,
    topic: 'Database Sharding',
    question: 'Which challenge is a primary trade-off when horizontally sharding a relational database across multiple independent DB servers?',
    options: [
      'Read replicas can no longer be attached to shards.',
      'Cross-shard JOINs and distributed transactions become slow or unsupported, and shard key choice can create hotspots.',
      'Data can no longer be cached in Redis.',
      'Vertical scaling becomes permanently disabled.'
    ],
    correctIndex: 1,
    explanation: 'Once rows live on separate database instances, SQL JOINs across shards require expensive scatter-gather queries and resharding is operationally complex if a poor shard key creates celebrity hotspots.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 2: Back-of-the-Envelope Estimation
  // =========================================================================
  {
    id: 'q2-1',
    chapterId: 2,
    topic: 'QPS Estimation',
    question: 'If an application has 100 Million Daily Active Users (DAU) and each user performs an average of 10 requests per day, what is the approximate Average QPS?',
    options: [
      '1,157 QPS',
      '10,000 QPS',
      '115,700 QPS',
      '1,000,000 QPS'
    ],
    correctIndex: 1,
    explanation: 'Total requests/day = 100M * 10 = 1 Billion requests/day. Using the rule of thumb (1 day ≈ 100,000 seconds): 1,000,000,000 / 100,000 = 10,000 QPS (Exact: 1B / 86,400 ≈ 11,574 QPS).',
    difficulty: 'Medium'
  },
  {
    id: 'q2-2',
    chapterId: 2,
    topic: 'Latency Numbers',
    question: 'According to Jeff Dean\'s Latency Numbers, roughly how much faster is reading sequentially from Main Memory (RAM) compared to seeking on a standard Hard Disk (HDD)?',
    options: [
      'Approximately 2 times faster',
      'Approximately 10 times faster',
      'Approximately 10,000 to 100,000 times faster',
      'They operate at the same latency'
    ],
    correctIndex: 2,
    explanation: 'RAM reference takes ~100ns whereas a mechanical disk seek takes ~10,000,000ns (10ms) — a difference of ~100,000x! This is why caching hot data in RAM is essential.',
    difficulty: 'Medium'
  },
  {
    id: 'q2-3',
    chapterId: 2,
    topic: '80/20 Cache Sizing',
    question: 'When applying the 80/20 Pareto rule to size a Redis cache cluster, what are you estimating?',
    options: [
      'Allocating 80% of CPU cores to writes and 20% to reads.',
      'Holding the top 20% hottest daily read payload volume in RAM to serve ~80% of traffic.',
      'Replicating 20% of database tables while dropping 80% of backups.',
      'Compressing 80% of network headers into 20% of bandwidth.'
    ],
    correctIndex: 1,
    explanation: 'Because traffic follows a power-law distribution, caching 20% of daily accessed read data in RAM typically absorbs around 80% of total read requests.',
    difficulty: 'Easy'
  },
  {
    id: 'q2-4',
    chapterId: 2,
    topic: 'Peak & Storage Multipliers',
    question: 'A service receives 50M writes/day at 1 KB average payload. Roughly how much 5-year raw storage is needed BEFORE replication (assuming 365 days/year)?',
    options: [
      '~18.25 TB',
      '~91.25 TB',
      '~9.1 GB',
      '~912.5 TB'
    ],
    correctIndex: 1,
    explanation: 'Daily storage = 50M * 1 KB = 50 GB/day. Over 5 years: 50 GB * 365 * 5 ≈ 91,250 GB ≈ 91.25 TB (before 3x replication factor).',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 3: A Framework For System Design Interviews
  // =========================================================================
  {
    id: 'q3-1',
    chapterId: 3,
    topic: 'Interview Pacing',
    question: 'In the standard 45-minute System Design interview framework, what is the #1 mistake candidates make in the first 3-5 minutes?',
    options: [
      'Asking about DAU and read/write ratios.',
      'Jumping straight into specific technologies (Kafka, microservices, Cassandra) before clarifying requirements and scope.',
      'Drawing a client and load balancer on the whiteboard.',
      'Estimating peak QPS and storage.'
    ],
    correctIndex: 1,
    explanation: 'Jumping straight into architecture without clarifying functional/non-functional requirements and scale wastes time solving the wrong problem.',
    difficulty: 'Easy'
  },
  {
    id: 'q3-2',
    chapterId: 3,
    topic: 'Time Allocation',
    question: 'Which step should receive the largest single block of time (15-20 minutes) in a 45-minute system design interview?',
    options: [
      'Step 1: Problem & Scope Clarification',
      'Step 2: High-Level Architecture Blueprint',
      'Step 3: Design Deep Dive into top bottlenecks, algorithms, and data models',
      'Step 4: Wrap-up & Telemetry'
    ],
    correctIndex: 2,
    explanation: 'After aligning on requirements (3-5m) and high-level design (10-15m), senior evaluations focus heavily on Step 3 (15-20m): deep dives into bottlenecks, locking, partitioning, and trade-offs.',
    difficulty: 'Easy'
  },
  {
    id: 'q3-3',
    chapterId: 3,
    topic: 'Non-Functional Requirements',
    question: 'Why must you explicitly establish Non-Functional Requirements (latency, availability vs consistency, durability) during Step 1?',
    options: [
      'To memorize textbook definitions for the interviewer.',
      'Because they directly dictate architectural choices such as synchronous vs async writes, SQL vs NoSQL, and caching.',
      'Because functional requirements are optional.',
      'To avoid drawing database schemas in Step 2.'
    ],
    correctIndex: 1,
    explanation: 'Whether a system prioritizes strict consistency (payment ledger) or ultra-low latency & high availability (news feed) changes the entire database, replication, and caching design.',
    difficulty: 'Medium'
  },
  {
    id: 'q3-4',
    chapterId: 3,
    topic: 'Step 4 Wrap-Up',
    question: 'During the final 3-5 minutes (Wrap-Up), what differentiates a Staff/Senior-level candidate?',
    options: [
      'Listing every AWS product name they know.',
      'Proactively identifying Single Points of Failure (SPOFs), failure recovery paths, SLIs/SLOs, and next scale bottlenecks.',
      'Erasing the whiteboard and starting over.',
      'Refusing to discuss any weaknesses of their proposed architecture.'
    ],
    correctIndex: 1,
    explanation: 'Senior engineers proactively critique their own design, identify SPOFs, define observability metrics (p99 latency, error rate), and explain how the system evolves at 10x scale.',
    difficulty: 'Medium'
  },

  // =========================================================================
  // CHAPTER 4: Design A Rate Limiter
  // =========================================================================
  {
    id: 'q4-1',
    chapterId: 4,
    topic: 'Token Bucket vs Leaky Bucket',
    question: 'What is the primary advantage of the Token Bucket algorithm over the Leaky Bucket algorithm for public REST APIs?',
    options: [
      'Token Bucket consumes zero memory.',
      'Token Bucket allows short bursts of legitimate traffic as long as tokens remain, whereas Leaky Bucket strictly enforces a constant outbound rate.',
      'Token Bucket guarantees strict FIFO ordering of all requests.',
      'Token Bucket does not require timestamp tracking.'
    ],
    correctIndex: 1,
    explanation: 'Token Bucket allows traffic bursts up to the max bucket capacity, which aligns with normal user web browsing behavior. Leaky bucket smooths traffic into a rigid constant rate.',
    difficulty: 'Medium'
  },
  {
    id: 'q4-2',
    chapterId: 4,
    topic: 'Distributed Atomicity',
    question: 'How do you prevent Time-of-Check to Time-of-Use (TOCTOU) race conditions when implementing a distributed rate limiter with Redis?',
    options: [
      'Use HTTP 302 redirects.',
      'Execute rate check and increment operations inside an atomic Redis Lua script.',
      'Increase the TTL of the Redis key.',
      'Use MySQL table locks on every request.'
    ],
    correctIndex: 1,
    explanation: 'Redis executes Lua scripts atomically in a single event loop iteration, guaranteeing no other concurrent request can interleave between checking the token limit and updating it.',
    difficulty: 'Hard'
  },
  {
    id: 'q4-3',
    chapterId: 4,
    topic: 'Fixed Window Counter Flaw',
    question: 'What is the well-known boundary flaw of the Fixed Window Counter rate-limiting algorithm?',
    options: [
      'It requires storing every request timestamp in a Sorted Set.',
      'A burst of requests right before and right after a window boundary can allow 2x the intended rate limit.',
      'It always drops valid requests at the start of every hour.',
      'It cannot work behind an API Gateway.'
    ],
    correctIndex: 1,
    explanation: 'If the limit is 100 req/min, a client can send 100 requests at 12:00:59 and 100 more at 12:01:01 — 200 requests in 2 seconds across the boundary.',
    difficulty: 'Medium'
  },
  {
    id: 'q4-4',
    chapterId: 4,
    topic: 'HTTP Rate Limit Headers',
    question: 'When a request is throttled by a distributed rate limiter, which HTTP status code and standard headers should be returned?',
    options: [
      'HTTP 503 with Content-Length only',
      'HTTP 429 Too Many Requests with X-Ratelimit-Remaining, X-Ratelimit-Limit, and X-Ratelimit-Retry-After',
      'HTTP 401 Unauthorized with Set-Cookie',
      'HTTP 301 Moved Permanently'
    ],
    correctIndex: 1,
    explanation: 'HTTP 429 informs clients they exceeded quota, while X-Ratelimit-Retry-After tells well-behaved SDKs exactly how long to back off before retrying.',
    difficulty: 'Easy'
  },

  // =========================================================================
  // CHAPTER 5: Design Consistent Hashing
  // =========================================================================
  {
    id: 'q5-1',
    chapterId: 5,
    topic: 'Minimal Key Redistribution',
    question: 'When adding a new cache node to a Consistent Hashing ring with N nodes, what fraction of keys need to be rehashed on average?',
    options: [
      '100% of all keys',
      '(N - 1) / N of all keys',
      '1 / N of all keys',
      '0% of all keys'
    ],
    correctIndex: 2,
    explanation: 'In consistent hashing, adding a node only affects the partition slice between the new node and its predecessor. On average, only 1/N of keys are redistributed.',
    difficulty: 'Medium'
  },
  {
    id: 'q5-2',
    chapterId: 5,
    topic: 'Virtual Nodes',
    question: 'Why are Virtual Nodes (Vnodes) introduced into Consistent Hashing rings?',
    options: [
      'To prevent cryptographic collision in MD5.',
      'To ensure a uniform, balanced distribution of keys across physical nodes and handle heterogeneous server capacities.',
      'To compress the memory footprint of the ring.',
      'To encrypt cache keys on disk.'
    ],
    correctIndex: 1,
    explanation: 'Without virtual nodes, random placement of few nodes creates severe hotspot partitions. 100-300 virtual nodes per physical machine evenly distribute key ranges across the ring.',
    difficulty: 'Medium'
  },
  {
    id: 'q5-3',
    chapterId: 5,
    topic: 'Modular Hashing Failure',
    question: 'Why does naive modular hashing `hash(key) % N` fail catastrophically in a distributed cache cluster?',
    options: [
      'Modulo arithmetic is too slow for modern CPUs.',
      'Changing N (adding or removing even 1 server) remaps almost all keys simultaneously, causing a thundering herd cache miss storm.',
      'Modulo hashing only supports integer keys.',
      'It forces all cache nodes to share one network card.'
    ],
    correctIndex: 1,
    explanation: 'When N changes from 4 to 3, `hash(key) % 4` vs `hash(key) % 3` produces different outputs for ~75%+ of keys, invalidating nearly the entire cache at once.',
    difficulty: 'Easy'
  },
  {
    id: 'q5-4',
    chapterId: 5,
    topic: 'Ring Lookup Complexity',
    question: 'If a consistent hash ring has V total virtual nodes stored in a sorted array/TreeMap, what is the time complexity to find the target server for a key?',
    options: [
      'O(V) linear scan',
      'O(log V) via binary search clockwise on the ring',
      'O(V^2)',
      'O(N!)'
    ],
    correctIndex: 1,
    explanation: 'Virtual node positions are kept sorted along the [0, 2^32 - 1] ring, allowing binary search in O(log V) time to locate the first node clockwise from `hash(key)`.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 6: Design A Key-Value Store
  // =========================================================================
  {
    id: 'q6-1',
    chapterId: 6,
    topic: 'Quorum Consensus',
    question: 'In a distributed Key-Value store with N=3 replicas, which configuration guarantees Strong Consistency (Quorum Consensus)?',
    options: [
      'W = 1, R = 1',
      'W = 1, R = 2',
      'W = 2, R = 2',
      'W = 1, R = 3'
    ],
    correctIndex: 2,
    explanation: 'Quorum consensus requires W + R > N. With N=3, setting W=2 and R=2 gives 2 + 2 = 4 > 3, ensuring that the read set and write set overlap on at least one up-to-date replica node.',
    difficulty: 'Medium'
  },
  {
    id: 'q6-2',
    chapterId: 6,
    topic: 'LSM-Tree Storage Engine',
    question: 'How do LSM-Tree based stores (Cassandra, RocksDB) achieve blazing-fast write throughput compared to B-Tree databases?',
    options: [
      'They skip persistence entirely and never write to disk.',
      'They append to a sequential WAL and buffer sorted writes in an in-memory MemTable, flushing immutable SSTables sequentially to disk.',
      'They lock the entire database table on every write.',
      'They store all values inside HTTP cookies.'
    ],
    correctIndex: 1,
    explanation: 'LSM-Trees turn random writes into fast sequential disk I/O (WAL + MemTable -> SSTable flushes) and merge files asynchronously via background compaction.',
    difficulty: 'Hard'
  },
  {
    id: 'q6-3',
    chapterId: 6,
    topic: 'Gossip Protocol & Failure Detection',
    question: 'Why do Dynamo-style Key-Value stores use a decentralized Gossip Protocol instead of a single central heartbeat monitor?',
    options: [
      'Gossip guarantees zero network bandwidth usage.',
      'Gossip avoids a central single point of failure by having nodes exchange membership states peer-to-peer.',
      'Central monitors cannot run over TCP.',
      'Gossip automatically resolves SQL foreign key constraints.'
    ],
    correctIndex: 1,
    explanation: 'Each node periodically shares its heartbeat table with a few random peers, allowing node failure detection across the cluster without a central coordinator bottleneck.',
    difficulty: 'Medium'
  },
  {
    id: 'q6-4',
    chapterId: 6,
    topic: 'Conflict Resolution',
    question: 'When concurrent writes occur across partitioned replicas, what mechanism detects causal ordering vs true conflicts?',
    options: [
      'Base62 encoding',
      'Vector Clocks ([node, version] pairs)',
      'HTTP 302 redirects',
      'DNS TTL records'
    ],
    correctIndex: 1,
    explanation: 'Vector clocks track `[server, counter]` ancestry per object version, allowing the store to tell whether one version supersedes another or if sibling versions conflict.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 7: Design A Unique ID Generator In Distributed Systems
  // =========================================================================
  {
    id: 'q7-1',
    chapterId: 7,
    topic: 'Snowflake Bit Layout',
    question: 'In the Twitter Snowflake 64-bit ID layout, why are the 41 timestamp bits placed at the high-order bits directly after the sign bit?',
    options: [
      'To ensure IDs generated across workers are roughly sortable in chronological order by primary key B-Trees.',
      'To allow negative IDs.',
      'To prevent the server from running out of memory.',
      'To encrypt the worker ID.'
    ],
    correctIndex: 0,
    explanation: 'Placing timestamp bits in the most significant bit positions ensures newer IDs are numerically larger than older IDs, making them naturally time-sortable and append-friendly in database B-Trees.',
    difficulty: 'Easy'
  },
  {
    id: 'q7-2',
    chapterId: 7,
    topic: 'Snowflake Throughput Math',
    question: 'With 12 bits allocated to the sequence number in Snowflake, how many unique IDs can a SINGLE worker node generate per millisecond?',
    options: [
      '256 IDs/ms',
      '1,024 IDs/ms',
      '4,096 IDs/ms',
      '65,536 IDs/ms'
    ],
    correctIndex: 2,
    explanation: '2^12 = 4,096 sequence values (0 to 4095) per millisecond per worker node, which equates to over 4 million IDs/sec on one worker without network coordination.',
    difficulty: 'Medium'
  },
  {
    id: 'q7-3',
    chapterId: 7,
    topic: 'UUIDv4 vs Snowflake',
    question: 'Why do random 128-bit UUIDv4 primary keys degrade MySQL InnoDB B-Tree write performance at high scale?',
    options: [
      'UUIDs are incompatible with UTF-8.',
      'Random values force inserts into arbitrary B-Tree leaf pages, causing frequent page splits and cache misses instead of sequential appends.',
      'UUIDs can only store 32 unique numbers.',
      'InnoDB refuses to index columns larger than 16 bits.'
    ],
    correctIndex: 1,
    explanation: 'InnoDB clusters rows by primary key. Random UUIDv4 inserts scatter across disk pages, thrashing the buffer pool, whereas time-ordered 64-bit Snowflake IDs append sequentially.',
    difficulty: 'Medium'
  },
  {
    id: 'q7-4',
    chapterId: 7,
    topic: 'NTP Clock Drift',
    question: 'What happens in a Snowflake worker if an NTP clock synchronization step moves the system clock backward?',
    options: [
      'Nothing happens; timestamps are ignored.',
      'It risks generating duplicate IDs unless the worker waits for the clock to catch up or refuses requests beyond a small drift threshold.',
      'It automatically doubles the datacenter ID bits.',
      'It switches to Base64 encoding.'
    ],
    correctIndex: 1,
    explanation: 'Because uniqueness depends on monotonically non-decreasing timestamps + sequence numbers, clock regression is handled by waiting out small drifts (<= 5ms) or failing health checks on larger drifts.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 8: Design A URL Shortener
  // =========================================================================
  {
    id: 'q8-1',
    chapterId: 8,
    topic: 'Base62 Encoding',
    question: 'Why is Base62 encoding ([0-9, a-z, A-Z]) preferred over Base64 for URL shortener aliases?',
    options: [
      'Base62 produces shorter strings than Base64.',
      'Base64 contains characters like "+" and "/" which have special meanings in HTTP URLs and require URL escaping.',
      'Base62 compresses data with gzip automatically.',
      'Base64 is limited to 1,000 URLs.'
    ],
    correctIndex: 1,
    explanation: 'Base64 includes `+` and `/`, which are reserved URL query/path delimiters. Base62 uses only alphanumeric characters, making every token 100% URL-safe without escaping.',
    difficulty: 'Easy'
  },
  {
    id: 'q8-2',
    chapterId: 8,
    topic: '301 vs 302 Redirects',
    question: 'If your URL shortener needs accurate click analytics on every visit, should you return HTTP 301 or HTTP 302?',
    options: [
      'HTTP 301 Moved Permanently, because browsers cache the redirect and bypass your server on repeat clicks.',
      'HTTP 302 Found (Temporary), because browsers do not cache it permanently and continue hitting your server for tracking.',
      'HTTP 404 Not Found.',
      'HTTP 200 OK with an empty body.'
    ],
    correctIndex: 1,
    explanation: 'HTTP 301 tells browsers to cache the target URL permanently, starving your analytics pipeline of future clicks. HTTP 302 ensures requests hit your redirection service for tracking.',
    difficulty: 'Medium'
  },
  {
    id: 'q8-3',
    chapterId: 8,
    topic: 'Capacity Math',
    question: 'How many unique short URLs can a 7-character Base62 code represent?',
    options: [
      '~620 thousand',
      '~3.5 million',
      '~3.5 trillion (62^7)',
      '~100 billion'
    ],
    correctIndex: 2,
    explanation: '62^7 ≈ 3.52 trillion unique combinations — enough for 100 million URLs/day for nearly 100 years.',
    difficulty: 'Easy'
  },
  {
    id: 'q8-4',
    chapterId: 8,
    topic: 'ID Generation vs Hashing',
    question: 'Why is combining a Unique ID Generator + Base62 encoding cleaner than truncating an MD5/SHA-256 hash to 7 characters?',
    options: [
      'MD5 cannot hash HTTPS URLs.',
      'Truncating cryptographic hashes causes collisions that require database checks and retry loops, whereas Unique ID -> Base62 is mathematically collision-free.',
      'Base62 automatically encrypts the long URL.',
      'Unique IDs eliminate the need to store the long URL in a database.'
    ],
    correctIndex: 1,
    explanation: 'Every distinct integer maps bijectively to a unique Base62 string, guaranteeing zero hash collisions and eliminating retry-on-conflict DB queries.',
    difficulty: 'Medium'
  },

  // =========================================================================
  // CHAPTER 9: Design A Web Crawler
  // =========================================================================
  {
    id: 'q9-1',
    chapterId: 9,
    topic: 'URL Frontier Architecture',
    question: 'Why does a scalable Web Crawler split its URL Frontier into Priority Queues and Politeness Queues?',
    options: [
      'To execute JavaScript inside Redis.',
      'To prioritize high-value pages (PageRank) while ensuring only one worker crawls a given host at a respectful rate.',
      'To replace DNS resolution completely.',
      'To bypass robots.txt directives.'
    ],
    correctIndex: 1,
    explanation: 'Priority queues rank important URLs first, while per-host FIFO Politeness queues enforce crawl delays so the crawler does not DoS target websites and get IP-banned.',
    difficulty: 'Medium'
  },
  {
    id: 'q9-2',
    chapterId: 9,
    topic: 'URL Deduplication',
    question: 'Which probabilistic data structure allows a crawler to check whether billions of URLs have already been seen using minimal RAM?',
    options: [
      'Bloom Filter',
      'B+ Tree on spinning HDD',
      'Adjacency Matrix',
      'Double-Entry Ledger'
    ],
    correctIndex: 0,
    explanation: 'A Bloom Filter uses bit arrays and multiple hash functions to test membership in O(k) time with ~10 bits per URL (zero false negatives, tunable tiny false positive rate).',
    difficulty: 'Easy'
  },
  {
    id: 'q9-3',
    chapterId: 9,
    topic: 'Spider Traps',
    question: 'What is a "Spider Trap" in web crawling, and how do engineers mitigate it?',
    options: [
      'A firewall rule that blocks HTTP/2.',
      'Dynamically generated infinite URL loops (like infinite calendars); mitigated by setting max URL length/depth limits and domain heuristics.',
      'A DNS caching failure.',
      'A broken CSS stylesheet.'
    ],
    correctIndex: 1,
    explanation: 'Infinite dynamic URLs (e.g. `/calendar?year=9999`) trap naive crawlers forever. Capping URL length, path depth, and per-domain page budgets prevents wasting crawl resources.',
    difficulty: 'Medium'
  },
  {
    id: 'q9-4',
    chapterId: 9,
    topic: 'DNS Bottleneck',
    question: 'Why do production web crawlers run a dedicated local/distributed DNS cache instead of relying on synchronous OS DNS lookups?',
    options: [
      'OS DNS calls only support IPv6.',
      'Standard synchronous DNS resolution can take 10–100ms+ per fetch and quickly becomes the primary throughput bottleneck across thousands of fetcher threads.',
      'Local DNS caches remove the need for HTML parsing.',
      'DNS servers block UDP packets from crawlers.'
    ],
    correctIndex: 1,
    explanation: 'At tens of thousands of pages/sec, synchronous DNS queries stall fetcher threads. Caching DNS mappings locally with periodic refresh keeps fetchers saturated.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 10: Design A Notification System
  // =========================================================================
  {
    id: 'q10-1',
    chapterId: 10,
    topic: 'Per-Channel Queues',
    question: 'Why should iOS Push (APNs), Android Push (FCM), SMS, and Email each have separate message queues?',
    options: [
      'Kafka only allows 1 topic per server.',
      'To prevent head-of-line blocking—e.g., a slow bulk marketing email batch or an SMS outage will not delay high-priority OTP pushes.',
      'Because SMS messages use WebSockets.',
      'To avoid storing user preferences.'
    ],
    correctIndex: 1,
    explanation: 'Isolating channels into dedicated queues and worker pools allows independent scaling, rate limiting, and retry policies per third-party provider.',
    difficulty: 'Easy'
  },
  {
    id: 'q10-2',
    chapterId: 10,
    topic: 'Duplicate Prevention',
    question: 'How does a notification system ensure a user does not receive the exact same alert twice if a worker crashes and retries a message?',
    options: [
      'Disable retries completely.',
      'Attach a unique event/idempotency key checked in Redis/DB before dispatching to the third-party provider.',
      'Use UDP instead of TCP.',
      'Send notifications only once per week.'
    ],
    correctIndex: 1,
    explanation: 'Distributed queues provide at-least-once delivery. Deduplicating via a unique `notification_id` before calling APNs/Twilio prevents duplicate user-facing alerts.',
    difficulty: 'Medium'
  },
  {
    id: 'q10-3',
    chapterId: 10,
    topic: 'Reliability & Dead Letter Queues',
    question: 'What should happen when a third-party gateway (e.g. Twilio) rejects or times out on a notification after exponential backoff retries?',
    options: [
      'Block the entire worker thread indefinitely.',
      'Route the failed payload to a Dead Letter Queue (DLQ) for inspection, alerting, and replay while keeping healthy messages flowing.',
      'Delete the user account.',
      'Restart the database master.'
    ],
    correctIndex: 1,
    explanation: 'Exponential backoff handles transient outages, and a DLQ captures poison pills or persistent failures for debugging without halting queue consumption.',
    difficulty: 'Medium'
  },
  {
    id: 'q10-4',
    chapterId: 10,
    topic: 'Cascading Outages',
    question: 'Why is calling APNs or SendGrid synchronously inside the main API request handler dangerous?',
    options: [
      'External provider latency spikes quickly exhaust web server thread/connection pools, taking down your core application.',
      'APNs does not accept HTTPS calls from API servers.',
      'Synchronous calls bypass user opt-out settings.',
      'It increases Base62 collision probability.'
    ],
    correctIndex: 0,
    explanation: 'Decoupling producers from slow external vendors via message queues protects core API availability and isolates third-party latency.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 11: Design A News Feed System
  // =========================================================================
  {
    id: 'q11-1',
    chapterId: 11,
    topic: 'Celebrity Hotkey Problem',
    question: 'In a News Feed architecture, why is a pure Fanout-on-Write (Push model) problematic for celebrity accounts with 50M+ followers?',
    options: [
      'Celebrities post too frequently.',
      'Writing a single post requires updating 50 million separate user feed caches in Redis, causing massive queue lag (hotkey write amplification).',
      'Followers cannot read celebrity posts from cache.',
      'Cassandra does not support celebrity users.'
    ],
    correctIndex: 1,
    explanation: 'Fanout-on-write multiplies one write by millions of followers. For celebrities, a hybrid approach pulls their posts at feed read time (Fanout-on-read).',
    difficulty: 'Medium'
  },
  {
    id: 'q11-2',
    chapterId: 11,
    topic: 'Hybrid Fanout Model',
    question: 'How does the Hybrid Fanout model combine Fanout-on-Write and Fanout-on-Read?',
    options: [
      'It stores all posts in browser localStorage.',
      'Regular users push post IDs to followers\' Redis feed caches on write, while celebrity posts are pulled and merged dynamically on read.',
      'All feeds are rebuilt every 24 hours via batch SQL.',
      'It disables caching for all users.'
    ],
    correctIndex: 1,
    explanation: 'Using Push for 99% of normal users keeps feed reads sub-20ms, while Pull for high-follower celebrities avoids millions of redundant Redis writes per post.',
    difficulty: 'Medium'
  },
  {
    id: 'q11-3',
    chapterId: 11,
    topic: 'Feed Cache Hydration',
    question: 'Why should a user\'s Redis feed cache (e.g., ZSET) store only `(post_id, user_id)` tuples rather than full post text, media URLs, and avatars?',
    options: [
      'Redis cannot store strings.',
      'Storing lightweight IDs drastically reduces RAM footprint and avoids stale profile/content data; full post objects are hydrated from a post/user cache on read.',
      'Full objects cannot be serialized as JSON.',
      'ZSETs only accept 1-byte entries.'
    ],
    correctIndex: 1,
    explanation: 'Caching only IDs keeps memory costs low (especially for inactive users) and guarantees edited posts or updated user avatars appear fresh during hydration.',
    difficulty: 'Hard'
  },
  {
    id: 'q11-4',
    chapterId: 11,
    topic: 'Cold/Inactive Users',
    question: 'What optimization prevents wasting Redis RAM on users who have not opened the app in 6 months?',
    options: [
      'Delete their historical posts from SQL.',
      'Evict inactive users\' feed caches via LRU/TTL and fall back to Fanout-on-Read if they return.',
      'Move their feeds to CDN edge JS files.',
      'Disable fanout for all mobile clients.'
    ],
    correctIndex: 1,
    explanation: 'Only active users need hot precomputed feed caches in RAM; inactive users are reconstructed on demand if they log back in.',
    difficulty: 'Easy'
  },

  // =========================================================================
  // CHAPTER 12: Design A Chat System
  // =========================================================================
  {
    id: 'q12-1',
    chapterId: 12,
    topic: 'Transport Protocol',
    question: 'Why are persistent WebSockets preferred over HTTP short polling for real-time 1-on-1 and group chat?',
    options: [
      'HTTP cannot transfer UTF-8 text.',
      'WebSockets establish a full-duplex persistent TCP connection allowing instant server-to-client push without constant polling overhead or battery drain.',
      'WebSockets bypass all firewalls automatically with zero handshake.',
      'WebSockets store chat history permanently inside the browser.'
    ],
    correctIndex: 1,
    explanation: 'Short polling wastes bandwidth, CPU, and mobile battery checking for empty updates. WebSockets maintain a lightweight persistent channel for bidirectional real-time delivery.',
    difficulty: 'Easy'
  },
  {
    id: 'q12-2',
    chapterId: 12,
    topic: 'Connection Routing',
    question: 'When User A (connected to Chat Server 1) sends a message to User B (connected to Chat Server 7), how does Server 1 locate User B?',
    options: [
      'Server 1 broadcasts the message to every connected client globally.',
      'Service discovery / Redis stores a live `user_id -> chat_server_id` routing map so Server 1 forwards the packet to Server 7.',
      'User B polls MySQL every 10ms.',
      'DNS resolves `userB.chat.com` to Server 7.'
    ],
    correctIndex: 1,
    explanation: 'Because WebSockets are stateful TCP connections pinned to specific chat servers, a fast Redis presence/session map tracks which server holds each user\'s socket.',
    difficulty: 'Medium'
  },
  {
    id: 'q12-3',
    chapterId: 12,
    topic: 'Chat Storage Engine',
    question: 'Why do systems like Discord and Facebook Messenger prefer wide-column/NoSQL stores (Cassandra, ScyllaDB, HBase) over standard MySQL for billions of chat messages?',
    options: [
      'MySQL does not support primary keys.',
      'Chat workloads are write-heavy, append-only, and partitioned naturally by `(channel_id, message_id)` for fast sequential range scans.',
      'Cassandra automatically renders UI emojis.',
      'NoSQL stores delete messages after 1 hour.'
    ],
    correctIndex: 1,
    explanation: 'Key-value / wide-column databases excel at massive write ingestion and storing ordered message timelines per channel/conversation ID without heavy JOINs.',
    difficulty: 'Medium'
  },
  {
    id: 'q12-4',
    chapterId: 12,
    topic: 'Online Presence Flapping',
    question: 'How do you prevent a user\'s "Online / Offline" status indicator from rapidly flickering during brief mobile tunnel disconnects?',
    options: [
      'Update status only once every 24 hours.',
      'Use periodic heartbeats (e.g. every 5-10s) combined with a grace-period TTL/timeout (e.g. 30s) before marking the user offline.',
      'Require the user to manually toggle Online/Offline.',
      'Close the WebSocket after every single message.'
    ],
    correctIndex: 1,
    explanation: 'A heartbeat + grace TTL absorbs short network blips cleanly without spamming friends with false offline/online presence events.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 13: Design A Search Autocomplete System
  // =========================================================================
  {
    id: 'q13-1',
    chapterId: 13,
    topic: 'Trie Lookup Complexity',
    question: 'What is the time complexity of looking up suggestions for a prefix of length "p" in an in-memory Trie where each node stores the top 5 precomputed queries?',
    options: [
      'O(N) where N is the total dictionary word count',
      'O(p) where p is the length of the search prefix string',
      'O(p * log N)',
      'O(N^2)'
    ],
    correctIndex: 1,
    explanation: 'Traversing the Trie takes p steps (one node per character in prefix). Because the top 5 suggestions are precomputed and cached inside each node, fetching the list is O(1), making total lookup O(p).',
    difficulty: 'Medium'
  },
  {
    id: 'q13-2',
    chapterId: 13,
    topic: 'Offline Trie Rebuilding',
    question: 'Why should Trie query frequencies be aggregated offline (e.g., via MapReduce/Spark hourly snapshots) rather than mutating the live serving Trie on every keystroke?',
    options: [
      'Tries cannot be updated in memory.',
      'Mutating live serving Tries on millions of searches creates lock contention and harms p99 read latency; offline workers build fresh Trie snapshots and atomically swap them.',
      'Offline workers avoid using RAM entirely.',
      'Search frequencies never change.'
    ],
    correctIndex: 1,
    explanation: 'Separating the read-only serving Trie from offline analytics workers keeps read lookups lock-free and sub-10ms while safely updating rankings periodically.',
    difficulty: 'Hard'
  },
  {
    id: 'q13-3',
    chapterId: 13,
    topic: 'Client & Edge Optimizations',
    question: 'Which client-side technique dramatically reduces QPS to an autocomplete backend while a user is typing fast?',
    options: [
      'Sending an HTTP POST on every mouse move.',
      'Debouncing keystrokes (e.g. 150–300ms wait) and caching recent prefix results locally in browser memory.',
      'Disabling HTTPS.',
      'Using Base64 encoding on each letter.'
    ],
    correctIndex: 1,
    explanation: 'Debouncing waits briefly until typing pauses, eliminating redundant intermediate queries for prefixes the user immediately typed past.',
    difficulty: 'Easy'
  },
  {
    id: 'q13-4',
    chapterId: 13,
    topic: 'Trie Sharding',
    question: 'If the full Trie exceeds the RAM of a single server, how can it be effectively sharded across multiple Trie servers?',
    options: [
      'Randomly scatter nodes across servers.',
      'Shard by prefix range based on historical search query volume (e.g., `a-c`, `d-g`, `h-z`) so uneven letter distributions like "s" vs "x" are balanced.',
      'Store half of every word on one server and half on another.',
      'Convert the Trie into a linked list.'
    ],
    correctIndex: 1,
    explanation: 'Naive first-letter sharding (26 shards) is skewed because "s" has vastly more queries than "x". Prefix-range sharding guided by a shard map balancer keeps memory and QPS even.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 14: Design YouTube
  // =========================================================================
  {
    id: 'q14-1',
    chapterId: 14,
    topic: 'Adaptive Bitrate Streaming',
    question: 'Why does YouTube split videos into small 5–10 second segments encoded at multiple resolutions (360p, 720p, 1080p, 4K)?',
    options: [
      'To force users to download the entire movie before playback starts.',
      'To enable Adaptive Bitrate Streaming (HLS/DASH), allowing the player to switch quality chunk-by-chunk as network bandwidth fluctuates.',
      'Because S3 cannot store files larger than 1 MB.',
      'To convert audio into plain text.'
    ],
    correctIndex: 1,
    explanation: 'HLS/DASH manifest files list segments across bitrates so a mobile player smoothly drops from 1080p to 480p on weak cellular without stalling.',
    difficulty: 'Easy'
  },
  {
    id: 'q14-2',
    chapterId: 14,
    topic: 'DAG Transcoding Pipeline',
    question: 'Why is video transcoding modeled as a Directed Acyclic Graph (DAG) over parallel chunks rather than a single monolithic worker job?',
    options: [
      'A 2-hour 4K video split into GOP chunks can be transcoded, watermarked, and audio-processed in parallel across a worker fleet in minutes instead of hours.',
      'DAGs eliminate the need for object storage.',
      'Monolithic workers cannot read MP4 headers.',
      'DAGs convert video into Base62 URLs.'
    ],
    correctIndex: 0,
    explanation: 'Parallelizing GOP-aligned video segments and audio/thumbnail tasks in a DAG cuts upload-to-playable turnaround time dramatically and allows task-level retries.',
    difficulty: 'Medium'
  },
  {
    id: 'q14-3',
    chapterId: 14,
    topic: 'Pre-Signed Upload URLs',
    question: 'How does YouTube avoid routing multi-gigabyte raw video uploads through its application API servers?',
    options: [
      'It emails the video to an admin.',
      'The API issues pre-signed S3/Object Storage URLs so clients upload chunks directly to object storage (resumable multipart upload).',
      'It shrinks all videos to 10 KB in the browser.',
      'It stores videos inside Redis strings.'
    ],
    correctIndex: 1,
    explanation: 'Pre-signed multipart URLs decouple heavy binary upload bandwidth from stateless API servers and support resuming failed uploads from the last completed part.',
    difficulty: 'Medium'
  },
  {
    id: 'q14-4',
    chapterId: 14,
    topic: 'CDN Storage Economics',
    question: 'Since globally replicating every single long-tail video to all CDN edge PoPs is prohibitively expensive, what strategy do video platforms use?',
    options: [
      'Delete videos with fewer than 1,000 views.',
      'Serve only popular/trending videos from CDN edge caches and fetch long-tail low-view videos from regional origin storage on demand.',
      'Force users to host videos peer-to-peer only.',
      'Transcode long-tail videos at 1 FPS.'
    ],
    correctIndex: 1,
    explanation: 'Video popularity follows a steep long-tail curve; keeping the top ~20% hot content at CDN edges handles >80% of bandwidth while origin storage serves rare views.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 15: Design Google Drive
  // =========================================================================
  {
    id: 'q15-1',
    chapterId: 15,
    topic: 'Block-Level Delta Sync',
    question: 'When a user edits 1 page of a 500 MB file synced in Google Drive, why doesn\'t the client re-upload all 500 MB?',
    options: [
      'The file is converted to plain HTML.',
      'Files are split into fixed/content-defined blocks (e.g. 4MB) hashed with SHA-256; only the modified block(s) whose hashes changed are uploaded.',
      'Google Drive compresses 500 MB to 1 KB.',
      'The server edits the binary file remotely via SSH.'
    ],
    correctIndex: 1,
    explanation: 'Block-level chunking + content hashing (delta sync) saves massive bandwidth, speeds up sync, and enables cross-user deduplication.',
    difficulty: 'Easy'
  },
  {
    id: 'q15-2',
    chapterId: 15,
    topic: 'Metadata vs Block Storage',
    question: 'Why does cloud file storage strictly separate the Metadata Service (SQL/ACID) from Block Storage (S3)?',
    options: [
      'S3 cannot store filenames.',
      'Folder hierarchies, permissions, and file version pointers require ACID transactional consistency, whereas immutable encrypted 4MB chunks belong in cheap scalable object storage.',
      'SQL databases cannot store numbers.',
      'Metadata changes less often than 4MB blocks.'
    ],
    correctIndex: 1,
    explanation: 'Separating control plane metadata (ACID DB for version history & sharing) from data plane blocks (S3) lets both scale independently.',
    difficulty: 'Medium'
  },
  {
    id: 'q15-3',
    chapterId: 15,
    topic: 'Sync Notifications',
    question: 'How does Desktop Client B learn immediately when Client A finishes committing a new file version?',
    options: [
      'Client B downloads all files every 10 seconds.',
      'A Notification Service pushes a lightweight metadata invalidation event via WebSockets/long polling, prompting Client B to pull only changed block hashes.',
      'Client A sends a direct email to Client B.',
      'DNS updates the local hosts file.'
    ],
    correctIndex: 1,
    explanation: 'Push notifications signal sync events instantly, while offline clients catch up using a delta cursor (`since_version`) when they reconnect.',
    difficulty: 'Medium'
  },
  {
    id: 'q15-4',
    chapterId: 15,
    topic: 'Conflict Resolution',
    question: 'What happens if two offline users edit the exact same file and reconnect simultaneously?',
    options: [
      'The server randomly deletes both files.',
      'Optimistic concurrency detects a version mismatch on metadata commit; the first commit wins and the second creates a conflicted copy or prompts merge.',
      'Both edits overwrite byte-for-byte into a corrupted binary.',
      'The system locks the users\' laptops permanently.'
    ],
    correctIndex: 1,
    explanation: 'Because metadata commits check `expected_parent_version`, concurrent conflicting writes never silently overwrite someone else\'s work.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 16: Proximity Service
  // =========================================================================
  {
    id: 'q16-1',
    chapterId: 16,
    topic: 'Geohash Spatial Indexing',
    question: 'Why do SQL queries like `WHERE (lat - x)^2 + (lng - y)^2 < R^2` perform poorly on massive location tables?',
    options: [
      'SQL does not support subtraction.',
      'Standard 1D B-Tree indexes cannot efficiently intersect two independent range predicates (lat AND lng), triggering slow table scans.',
      'Floating-point coordinates cannot be stored in SQL.',
      'Databases reject square root formulas.'
    ],
    correctIndex: 1,
    explanation: 'Mapping 2D `(lat, lng)` coordinates into a 1D Geohash string or Quadtree/S2 cell lets standard indexes look up nearby spatial cells via fast prefix/range queries.',
    difficulty: 'Easy'
  },
  {
    id: 'q16-2',
    chapterId: 16,
    topic: 'Boundary Edge Case',
    question: 'When querying businesses inside a Geohash cell, why must you ALSO query its 8 neighboring Geohash cells?',
    options: [
      'To multiply QPS by 9 for load testing.',
      'Two businesses only 50 meters apart can sit on opposite sides of a Geohash grid boundary and share completely different prefixes.',
      'Because Geohash only encodes latitude.',
      'To delete stale businesses.'
    ],
    correctIndex: 1,
    explanation: 'Because Geohash divides space into a fixed grid, a user near a cell edge could miss a venue right across the street unless the 8 adjacent cells are included.',
    difficulty: 'Medium'
  },
  {
    id: 'q16-3',
    chapterId: 16,
    topic: 'Geohash vs Quadtree',
    question: 'What is a key operational advantage of a Quadtree over a fixed-precision Geohash when business density varies dramatically (Manhattan vs rural desert)?',
    options: [
      'Quadtrees require no RAM.',
      'Quadtrees dynamically subdivide dense areas into smaller cells while keeping sparse areas coarse, keeping per-leaf item counts balanced.',
      'Quadtrees never need neighbor checks.',
      'Quadtrees work without latitude or longitude.'
    ],
    correctIndex: 1,
    explanation: 'Fixed Geohash precision puts thousands of restaurants in one downtown cell and zero in rural cells, whereas Quadtrees adapt tree depth to local point density.',
    difficulty: 'Hard'
  },
  {
    id: 'q16-4',
    chapterId: 16,
    topic: 'Read vs Write Workload',
    question: 'Why are Proximity Services (Yelp/Google Places) heavily optimized for read caching rather than real-time location writes?',
    options: [
      'Businesses do not move second-by-second; business coordinates change rarely (batch/hourly updates), while search queries are read-heavy at 50k+ QPS.',
      'SQL cannot perform INSERT statements on coordinates.',
      'Geohashes expire every 5 seconds.',
      'Users only search once per year.'
    ],
    correctIndex: 0,
    explanation: 'Static/slowly changing business locations allow caching `geohash -> business_ids` and business profiles in Redis for sub-20ms search latency.',
    difficulty: 'Medium'
  },

  // =========================================================================
  // CHAPTER 17: Nearby Friends
  // =========================================================================
  {
    id: 'q17-1',
    chapterId: 17,
    topic: 'Redis Pub/Sub Broadcasting',
    question: 'How does the Nearby Friends architecture avoid polling a central geospatial database for 10M active users every 30 seconds?',
    options: [
      'By disabling location updates for everyone.',
      'Each moving user publishes their location to their own Redis Pub/Sub channel; only active online friends subscribed to that channel receive and compute distance.',
      'By storing all friend coordinates in DNS TXT records.',
      'By running SQL JOINs every 100ms.'
    ],
    correctIndex: 1,
    explanation: 'Pub/Sub fans out live location updates strictly to active friends over persistent WebSockets, reducing work from O(N^2) global scans to O(online friends).',
    difficulty: 'Medium'
  },
  {
    id: 'q17-2',
    chapterId: 17,
    topic: 'Location Cache Expiry',
    question: 'How should the Location Cache (storing each user\'s latest lat/lng) automatically handle a user who closes the app or loses signal?',
    options: [
      'Store coordinates forever in an append-only ledger.',
      'Set a Redis TTL (e.g., 10 minutes) on each user\'s location key so stale positions expire automatically.',
      'Run a full table DELETE every 5 seconds.',
      'Use an HTTP 301 redirect.'
    ],
    correctIndex: 1,
    explanation: 'Attaching a TTL refreshed by periodic location pings ensures users who go offline cleanly drop off friends\' nearby radar without manual cleanup.',
    difficulty: 'Easy'
  },
  {
    id: 'q17-3',
    chapterId: 17,
    topic: 'Scaling Redis Pub/Sub',
    question: 'If 10M users create 10M channels, a single Redis Pub/Sub instance cannot hold all subscriptions and bandwidth. How do you scale the Pub/Sub tier?',
    options: [
      'Run a single 10 TB swap file.',
      'Shard Pub/Sub channels across a cluster of Redis Pub/Sub servers using Consistent Hashing on `channel_id` (user_id).',
      'Replace Redis with SMTP email.',
      'Limit each user to 1 friend.'
    ],
    correctIndex: 1,
    explanation: 'Because Redis Pub/Sub channels are lightweight and independent, consistent hashing distributes `user_id` channels evenly across a horizontal Redis Pub/Sub ring.',
    difficulty: 'Hard'
  },
  {
    id: 'q17-4',
    chapterId: 17,
    topic: 'Initialization Flow',
    question: 'When User A first opens the Nearby Friends screen, before waiting for future movement pings, how do they see friends already nearby?',
    options: [
      'They must wait 1 hour for everyone to move.',
      'The WebSocket server fetches User A\'s friend list, reads current cached locations from the Location Cache, filters by radius, and sends an initial snapshot.',
      'It runs a Web Crawler over social media.',
      'It broadcasts User A\'s password.'
    ],
    correctIndex: 1,
    explanation: 'On connect, the server pulls the initial nearby snapshot from the Location Cache AND subscribes User A\'s WebSocket handler to each friend\'s Pub/Sub channel for live deltas.',
    difficulty: 'Medium'
  },

  // =========================================================================
  // CHAPTER 18: Design Google Maps
  // =========================================================================
  {
    id: 'q18-1',
    chapterId: 18,
    topic: 'Map Tile Pyramid',
    question: 'How do web and mobile map apps render the entire planet smoothly at any zoom level without downloading terabytes of imagery?',
    options: [
      'By rendering vector triangles from raw SQL on the phone.',
      'Using a pre-rendered Tile Pyramid indexed by `(z, x, y)` served from a CDN, loading only the small 256x256px tiles inside the viewport.',
      'By streaming a single 4K MP4 of Earth.',
      'By running Dijkstra on every pixel.'
    ],
    correctIndex: 1,
    explanation: 'Each zoom level `z` divides the world into `4^z` discrete tiles (`z/x/y`). Static tiles cache cleanly at CDN edges and only visible tiles are fetched.',
    difficulty: 'Easy'
  },
  {
    id: 'q18-2',
    chapterId: 18,
    topic: 'Contraction Hierarchies',
    question: 'Why can Google Maps compute cross-country driving routes in milliseconds instead of minutes of raw Dijkstra traversal?',
    options: [
      'It guesses a straight line between origin and destination.',
      'It uses Contraction Hierarchies (and partitioned routing tiles), precomputing highway shortcuts so searches skip millions of minor local streets.',
      'It runs brute-force BFS in the browser.',
      'It caches every pair of street addresses on Earth.'
    ],
    correctIndex: 1,
    explanation: 'Contraction Hierarchies rank nodes by road importance and insert precomputed shortcut edges, reducing search space by orders of magnitude.',
    difficulty: 'Medium'
  },
  {
    id: 'q18-3',
    chapterId: 18,
    topic: 'Live Traffic & ETA Updates',
    question: 'How does live traffic from millions of GPS probes continuously adjust ETAs and trigger reroutes?',
    options: [
      'Admins manually edit road speeds once a month.',
      'Anonymized GPS pings flow through Kafka/stream processors to update live edge weights in the traffic DB and push updated routes to active navigators.',
      'Clients query other nearby phones directly over Bluetooth.',
      'Traffic is inferred solely from weather forecasts.'
    ],
    correctIndex: 1,
    explanation: 'Stream aggregation computes real-time segment speeds from anonymized location probes, updating dynamic graph edge weights for ETA calculation and rerouting.',
    difficulty: 'Medium'
  },
  {
    id: 'q18-4',
    chapterId: 18,
    topic: 'Vector vs Raster Tiles',
    question: 'Why have modern mobile map apps largely shifted from PNG Raster Tiles to Vector Tiles?',
    options: [
      'Vector tiles cannot be compressed.',
      'Vector tiles transmit compact road geometry once, enabling smooth client-side rotation, crisp zooming, dark-mode styling, and smaller bandwidth.',
      'Raster tiles do not support zoom level 10.',
      'Vector tiles eliminate the need for GPS.'
    ],
    correctIndex: 1,
    explanation: 'Vector tiles are smaller over mobile networks and let the GPU render sharp labels and dynamic themes (night mode, 3D buildings) without re-downloading images.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 19: Distributed Message Queue
  // =========================================================================
  {
    id: 'q19-1',
    chapterId: 19,
    topic: 'Zero-Copy & PageCache',
    question: 'How does Apache Kafka achieve multi-gigabit throughput when serving messages to consumers from disk?',
    options: [
      'By holding all messages permanently in JVM heap memory.',
      'By utilizing the Linux OS PageCache and the Zero-Copy `sendfile()` system call to transfer bytes directly from disk cache to the network socket.',
      'By running SQLite instances inside each consumer.',
      'By encrypting messages with SHA-256.'
    ],
    correctIndex: 1,
    explanation: 'Zero-copy (`sendfile`) transfers bytes directly from OS PageCache to the Network Interface Card (NIC) without copying data into application memory, eliminating CPU context switches.',
    difficulty: 'Hard'
  },
  {
    id: 'q19-2',
    chapterId: 19,
    topic: 'Partition Ordering',
    question: 'In a Kafka topic with 12 partitions, how do you guarantee strict ordering for all events belonging to a specific `order_id` or `user_id`?',
    options: [
      'Set `acks=0` on the producer.',
      'Use `order_id` (or `user_id`) as the Partition Key so all related events hash to the exact same append-only partition.',
      'Assign 12 consumers to read the same partition concurrently.',
      'Store events in a Bloom Filter.'
    ],
    correctIndex: 1,
    explanation: 'Kafka guarantees FIFO ordering strictly within a single partition. Hashing by entity key ensures related events land in the same partition in order.',
    difficulty: 'Easy'
  },
  {
    id: 'q19-3',
    chapterId: 19,
    topic: 'Consumer Groups & Scaling',
    question: 'What happens if a Consumer Group has 8 consumer instances subscribed to a topic that only has 4 partitions?',
    options: [
      'Each partition is read by 2 consumers simultaneously for double speed.',
      '4 consumers each own 1 partition, while the remaining 4 consumers sit idle as standby.',
      'Kafka automatically splits the topic into 8 partitions.',
      'Messages are duplicated across all 8 consumers.'
    ],
    correctIndex: 1,
    explanation: 'Within a single Consumer Group, a partition can be assigned to at most one consumer at a time to preserve per-partition ordering and avoid duplicate processing.',
    difficulty: 'Medium'
  },
  {
    id: 'q19-4',
    chapterId: 19,
    topic: 'In-Sync Replicas (ISR)',
    question: 'What guarantee does setting producer `acks=all` (with `min.insync.replicas=2`) provide?',
    options: [
      'Zero network latency.',
      'The broker acknowledges a write only after the leader and required In-Sync Replicas commit it, preventing data loss if the leader crashes immediately.',
      'Consumers receive messages before producers send them.',
      'Partitions no longer need disk storage.'
    ],
    correctIndex: 1,
    explanation: '`acks=all` + `min.insync.replicas` ensures committed messages survive leader failure without silent data loss.',
    difficulty: 'Medium'
  },

  // =========================================================================
  // CHAPTER 20: Metrics Monitoring and Alerting System
  // =========================================================================
  {
    id: 'q20-1',
    chapterId: 20,
    topic: 'Gorilla Time-Series Compression',
    question: 'How does Facebook\'s Gorilla compression achieve >90% memory reduction in Time-Series Databases (TSDBs)?',
    options: [
      'By deleting 90% of timestamps.',
      'By encoding timestamp delta-of-deltas and XOR-ing consecutive floating-point metric values, which often change little between scrapes.',
      'By storing metrics as JPEG screenshots.',
      'By converting metrics into relational foreign keys.'
    ],
    correctIndex: 1,
    explanation: 'Metrics scraped at regular intervals have predictable timestamps (delta-of-delta ≈ 0) and slowly changing values (high leading/trailing zeros in XOR), packing points into a few bits.',
    difficulty: 'Hard'
  },
  {
    id: 'q20-2',
    chapterId: 20,
    topic: 'Pull vs Push Metrics',
    question: 'When is a Push-based metrics model generally preferred over a Pull-based (Prometheus scrape) model?',
    options: [
      'For long-running Kubernetes pods.',
      'For short-lived ephemeral jobs / serverless Lambdas that finish before a periodic scraper can reach them, or behind strict inbound firewalls.',
      'When you want automatic service discovery in Kubernetes.',
      'When using Gorilla compression.'
    ],
    correctIndex: 1,
    explanation: 'Pull works cleanly for long-running targets with service discovery and natural backpressure, whereas short-lived functions must push metrics to a gateway before exiting.',
    difficulty: 'Medium'
  },
  {
    id: 'q20-3',
    chapterId: 20,
    topic: 'Downsampling Rollups',
    question: 'How do monitoring systems allow querying 1-year historical CPU dashboards instantly without scanning billions of 10-second raw samples?',
    options: [
      'They cache every 10-second sample in browser cookies.',
      'Background rollup jobs downsample raw data into coarser retention tiers (e.g., 1-min averages after 7 days, 1-hour averages after 30 days).',
      'They run full-table SQL scans on HDDs.',
      'They drop all data older than 5 minutes.'
    ],
    correctIndex: 1,
    explanation: 'Multi-resolution downsampling preserves recent high-granularity debugging data while keeping long-term trend queries fast and storage-bounded.',
    difficulty: 'Easy'
  },
  {
    id: 'q20-4',
    chapterId: 20,
    topic: 'Label Cardinality Trap',
    question: 'Why is putting unbounded high-cardinality values like `user_id` or `request_uuid` into a TSDB metric label an anti-pattern?',
    options: [
      'TSDBs only allow integer labels.',
      'Every unique label combination creates a separate time series in the inverted index, causing memory explosion ("cardinality explosion") and OOM crashes.',
      'Labels are automatically encrypted.',
      'It slows down DNS resolution.'
    ],
    correctIndex: 1,
    explanation: 'TSDB inverted indexes track every unique label-set as an active series. High-cardinality dimensions belong in structured logs/traces, not metric tags.',
    difficulty: 'Medium'
  },

  // =========================================================================
  // CHAPTER 21: Ad Click Event Aggregation
  // =========================================================================
  {
    id: 'q21-1',
    chapterId: 21,
    topic: 'Stream Windowing',
    question: 'For billing advertisers per discrete minute (e.g. `12:00-12:01`, `12:01-12:02`) without double-counting any click, which windowing strategy is used?',
    options: [
      'Overlapping Sliding Window',
      'Non-overlapping Tumbling Window',
      'Session Window with infinite timeout',
      'Manual monthly CSV upload'
    ],
    correctIndex: 1,
    explanation: 'Tumbling windows partition time into fixed, disjoint intervals so every click belongs to exactly one billing bucket.',
    difficulty: 'Easy'
  },
  {
    id: 'q21-2',
    chapterId: 21,
    topic: 'Watermarks & Late Events',
    question: 'How do stream processors like Apache Flink handle ad clicks delayed by 20 seconds on a flaky mobile network (Event Time vs Processing Time)?',
    options: [
      'They silently drop all mobile clicks.',
      'They track Event Time using Watermarks with an allowed lateness window, emitting accurate counts even when packets arrive out of order.',
      'They wait 24 hours before processing any window.',
      'They adjust the server\'s system clock backward.'
    ],
    correctIndex: 1,
    explanation: 'Event-time windowing + Watermarks track progress in event time rather than arrival time, ensuring delayed mobile events still land in the correct minute bucket.',
    difficulty: 'Hard'
  },
  {
    id: 'q21-3',
    chapterId: 21,
    topic: 'Ad Click Deduplication',
    question: 'Why does an Ad Click pipeline need deduplication before billing an advertiser?',
    options: [
      'Browsers never retry requests.',
      'Accidental double-clicks, client network retries, or Kafka at-least-once redeliveries would otherwise overcharge advertisers.',
      'Deduplication makes ads load faster.',
      'OLAP databases cannot store duplicate numbers.'
    ],
    correctIndex: 1,
    explanation: 'Tracking unique `impression_id` / `click_id` in distributed state (RocksDB/Bloom/Redis) prevents duplicate billing from network retries or click spam.',
    difficulty: 'Medium'
  },
  {
    id: 'q21-4',
    chapterId: 21,
    topic: 'OLAP Storage',
    question: 'Why are aggregated ad metrics stored in columnar OLAP stores (ClickHouse, Apache Druid, Pinot) instead of row-oriented MySQL?',
    options: [
      'Columnar stores execute fast analytical GROUP BY, SUM, and time-range slice queries across billions of aggregated rows.',
      'MySQL does not support integer addition.',
      'Columnar stores cannot be queried with SQL.',
      'Druid stores data exclusively in client RAM.'
    ],
    correctIndex: 0,
    explanation: 'Columnar compression and vectorized scans let advertisers slice campaign performance across geo, device, and time in milliseconds.',
    difficulty: 'Medium'
  },

  // =========================================================================
  // CHAPTER 22: Hotel Reservation System
  // =========================================================================
  {
    id: 'q22-1',
    chapterId: 22,
    topic: 'Preventing Double Booking',
    question: 'Why does a naive `SELECT available_rooms ...` followed by `INSERT reservation` cause double-booking under concurrency?',
    options: [
      'SQL SELECT statements delete rows.',
      'Two concurrent requests can both read `available = 1` before either commits its reservation, overselling the last room (race condition).',
      'Redis blocks concurrent reads.',
      'HTTP/2 drops POST bodies.'
    ],
    correctIndex: 1,
    explanation: 'Without row-level locks (`SELECT FOR UPDATE`), optimistic versioning, or atomic conditional updates (`UPDATE ... WHERE total_reserved + 1 <= total_inventory`), concurrent buyers overwrite availability.',
    difficulty: 'Easy'
  },
  {
    id: 'q22-2',
    chapterId: 22,
    topic: 'Optimistic Locking',
    question: 'How does Optimistic Concurrency Control (OCC) prevent overselling without holding expensive long database locks?',
    options: [
      'It assumes conflicts are impossible and skips checks.',
      'It attaches a `version` column and executes `UPDATE ... SET reserved = reserved + 1, version = version + 1 WHERE version = @expected_version`, retrying or failing if 0 rows match.',
      'It locks the entire hotel table for 10 minutes.',
      'It uses a Bloom filter.'
    ],
    correctIndex: 1,
    explanation: 'Optimistic locking checks version equality atomically at commit time, providing high throughput when contention on a specific room/date is moderate.',
    difficulty: 'Medium'
  },
  {
    id: 'q22-3',
    chapterId: 22,
    topic: 'Temporary Cart Hold',
    question: 'How should a booking system reserve a user\'s room while they spend 5 minutes entering credit card details without holding a DB row lock?',
    options: [
      'Hold an open SQL transaction and `FOR UPDATE` lock for 10 minutes.',
      'Create a temporary hold record or Redis distributed lock with a 10-minute TTL that automatically releases inventory if payment is not completed.',
      'Charge the card before showing the price.',
      'Disable all other users globally.'
    ],
    correctIndex: 1,
    explanation: 'Never hold DB transactions open across user think-time. A short-lived hold state with TTL/expiry reclaims abandoned carts cleanly.',
    difficulty: 'Medium'
  },
  {
    id: 'q22-4',
    chapterId: 22,
    topic: 'Pessimistic vs Optimistic Locking',
    question: 'During a flash sale of 5 last rooms with 10,000 simultaneous buyers (extreme write contention), which concurrency approach avoids massive retry storms?',
    options: [
      'Infinite optimistic retries from every client.',
      'Pessimistic locking (`SELECT FOR UPDATE`) or serialized partition queuing so requests queue cleanly instead of failing 99.9% of optimistic commits.',
      'Disabling database indexes.',
      'Eventual consistency with W=1, R=1.'
    ],
    correctIndex: 1,
    explanation: 'Optimistic locking shines under low/moderate contention; under extreme hot-row contention, pessimistic row locks or serialized queues avoid wasted retry CPU.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 23: Distributed Email Service
  // =========================================================================
  {
    id: 'q23-1',
    chapterId: 23,
    topic: 'Metadata vs Blob Separation',
    question: 'Why should an email service store email headers/folder state separately from raw RFC-822 bodies and attachments?',
    options: [
      'Attachments cannot be transmitted over SMTP.',
      'Inbox listing queries only need small metadata rows (subject, sender, read flag) for instant pagination, while multi-MB attachments sit cheaply in S3 Object Storage.',
      'Relational databases cannot store strings.',
      'S3 automatically parses spam rules.'
    ],
    correctIndex: 1,
    explanation: 'Keeping large blobs out of the metadata database keeps inbox queries fast and indexes small in RAM while leveraging S3 for petabyte attachment storage.',
    difficulty: 'Easy'
  },
  {
    id: 'q23-2',
    chapterId: 23,
    topic: 'Email Authentication (SPF/DKIM/DMARC)',
    question: 'What distinct role does DKIM play in email deliverability compared to SPF?',
    options: [
      'DKIM compresses attachments.',
      'SPF lists authorized sending IP addresses in DNS, whereas DKIM cryptographically signs email headers/body with a private key so receivers verify integrity.',
      'DKIM replaces SMTP with WebSockets.',
      'SPF encrypts user passwords.'
    ],
    correctIndex: 1,
    explanation: 'SPF validates sender IP authorization, DKIM proves cryptographic message authenticity even across forwards, and DMARC defines policy + alignment reporting.',
    difficulty: 'Medium'
  },
  {
    id: 'q23-3',
    chapterId: 23,
    topic: 'Full-Text Inbox Search',
    question: 'How does a distributed email platform provide sub-100ms keyword search across a user\'s 50,000 archived emails?',
    options: [
      'Running `LIKE "%keyword%"` over S3 objects on every search.',
      'Asynchronously indexing email subjects, bodies, and senders into an inverted-index search engine (Elasticsearch / OpenSearch) partitioned by `user_id`.',
      'Downloading all 50,000 emails to the browser on login.',
      'Using a consistent hashing ring of Bloom filters.'
    ],
    correctIndex: 1,
    explanation: 'An asynchronous indexing pipeline feeds incoming messages into Elasticsearch, enabling fast inverted-index full-text search without touching cold blob storage.',
    difficulty: 'Medium'
  },
  {
    id: 'q23-4',
    chapterId: 23,
    topic: 'Attachment Deduplication',
    question: 'If a company sends a 10 MB PDF newsletter to 50,000 employees on the same email platform, how do you avoid storing 500 GB of identical PDFs?',
    options: [
      'Reject emails sent to more than 1 recipient.',
      'Store attachments content-addressed by SHA-256 hash in Object Storage so all 50,000 inbox metadata entries reference one immutable blob.',
      'Convert the PDF into 50,000 separate MP4s.',
      'Store attachments in browser localStorage.'
    ],
    correctIndex: 1,
    explanation: 'Content-addressed storage + reference counting stores identical attachment chunks once while giving each recipient independent folder/read metadata.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 24: S3-like Object Storage
  // =========================================================================
  {
    id: 'q24-1',
    chapterId: 24,
    topic: 'Erasure Coding Economics',
    question: 'How does Reed-Solomon (8+4) Erasure Coding compare to 3x Replication in storage overhead and fault tolerance?',
    options: [
      '8+4 Erasure Coding uses 300% storage overhead and tolerates 1 failure.',
      '8+4 Erasure Coding uses only 50% overhead (1.5x vs 3.0x) while tolerating up to 4 simultaneous shard/rack failures (vs 2 for 3x replication).',
      '3x Replication uses less disk than Erasure Coding.',
      'Erasure Coding cannot recover lost chunks.'
    ],
    correctIndex: 1,
    explanation: 'Splitting data into 8 data + 4 parity chunks (12 total) costs 12/8 = 1.5x storage while surviving any 4 lost chunks — dramatically cheaper and more durable at exabyte scale.',
    difficulty: 'Medium'
  },
  {
    id: 'q24-2',
    chapterId: 24,
    topic: 'Failure Domain Placement',
    question: 'Where should the Placement Service distribute the 12 chunks of an (8+4) erasure-coded object?',
    options: [
      'On 12 partitions of the exact same hard drive.',
      'Across 12 distinct failure domains (different disks, servers, racks, or availability zones) so a single rack/power failure cannot wipe more than 1 chunk.',
      'Inside the client browser\'s IndexedDB.',
      'All on the Metadata Database master.'
    ],
    correctIndex: 1,
    explanation: 'Failure-domain-aware placement guarantees correlated hardware failures (a bad switch or rack PDU) only affect a tiny fraction of parity budget.',
    difficulty: 'Easy'
  },
  {
    id: 'q24-3',
    chapterId: 24,
    topic: 'Control Plane vs Data Plane',
    question: 'Why does S3-like storage route object metadata (bucket/key mapping, ACLs) separately from bulk binary byte streams?',
    options: [
      'Metadata operations need low-latency transactional indexing and listing, whereas data nodes optimize sequential disk throughput and append-only volume compaction.',
      'Data nodes cannot speak HTTP.',
      'Metadata is never persisted to disk.',
      'Control planes only run at midnight.'
    ],
    correctIndex: 0,
    explanation: 'Separating Metadata Store from Data Store allows packing small objects into large append-only volume files without overloading metadata queries.',
    difficulty: 'Medium'
  },
  {
    id: 'q24-4',
    chapterId: 24,
    topic: 'Small Object Compaction',
    question: 'Why do object stores pack millions of small files into large fixed-size Data Volume files (e.g., 10 GB) instead of storing each file as a separate OS file?',
    options: [
      'Linux ext4/XFS metadata (inodes) and random disk seeks degrade severely with millions of tiny files; packing them into large volumes with an offset index preserves sequential I/O.',
      'OS kernels limit filenames to 3 characters.',
      'Large files automatically bypass TCP.',
      'Erasure coding only works on files over 1 TB.'
    ],
    correctIndex: 0,
    explanation: 'Packing small objects into large append-only volume files (and tracking `(volume_id, offset, size)` in metadata) prevents inode exhaustion and random I/O overhead.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 25: Real-time Gaming Leaderboard
  // =========================================================================
  {
    id: 'q25-1',
    chapterId: 25,
    topic: 'Redis Sorted Sets',
    question: 'Why are Redis Sorted Sets (ZSETs, backed by SkipLists + HashMaps) ideal for real-time gaming leaderboards?',
    options: [
      'They scan the entire dataset in O(N) on every rank lookup.',
      'They support O(log N) score updates (`ZADD`) and O(log N + M) top-K / relative rank queries (`ZREVRANK`, `ZREVRANGE`).',
      'They run SQL `GROUP BY` internally.',
      'They store leaderboard data on tape drives.'
    ],
    correctIndex: 1,
    explanation: 'Redis ZSETs maintain both an O(1) hash lookup by member and a sorted SkipList by score, returning exact ranks among millions of players in microseconds.',
    difficulty: 'Easy'
  },
  {
    id: 'q25-2',
    chapterId: 25,
    topic: 'Relative Surrounding Ranks',
    question: 'Which two Redis ZSET commands efficiently fetch the 5 players right above and 5 players right below a given `player_id`?',
    options: [
      '`KEYS *` followed by `FLUSHALL`',
      '`ZREVRANK` to find the player\'s current rank `r`, then `ZREVRANGE key (r-5) (r+5)`',
      '`LPUSH` and `RPOP`',
      '`SCAN` and `SELECT COUNT(*)`'
    ],
    correctIndex: 1,
    explanation: '`ZREVRANK` locates the player\'s descending rank in O(log N), and `ZREVRANGE` slices the 11-player window around that rank in O(log N + 11).',
    difficulty: 'Medium'
  },
  {
    id: 'q25-3',
    chapterId: 25,
    topic: 'Sharding 500M+ Players',
    question: 'When a global leaderboard grows to 500M+ players and exceeds a single Redis node\'s RAM, what is the cleanest sharding strategy for `Top 100` and exact ranks?',
    options: [
      'Hash-shard by `user_id` and merge all 500M scores on every query.',
      'Range-shard by Score Tiers (e.g., `0-1000`, `1001-5000`, `5001+`) while keeping each shard\'s total player count cached for rank offsets.',
      'Disable the Top 100 view.',
      'Move everything back to unindexed MySQL.'
    ],
    correctIndex: 1,
    explanation: 'Score-range sharding ensures the Top 100 query only hits the highest tier shard, and summing counts of higher tiers yields a player\'s exact global rank.',
    difficulty: 'Hard'
  },
  {
    id: 'q25-4',
    chapterId: 25,
    topic: 'Tie-Breaking Order',
    question: 'In Redis ZSETs, if two players achieve the exact same integer score, how do you break ties so the player who reached that score EARLIER ranks higher?',
    options: [
      'Redis automatically sorts ties randomly.',
      'Encode a composite score: `score + (MAX_TS - timestamp) / scale` (or bit-packed float/integer) so earlier timestamps produce slightly larger sort values.',
      'Delete the second player\'s score.',
      'Store players in an unsorted Set.'
    ],
    correctIndex: 1,
    explanation: 'Redis sorts equal ZSET scores lexicographically by member name by default; embedding an inverted timestamp fraction deterministically rewards the earlier achiever.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 26: Payment System
  // =========================================================================
  {
    id: 'q26-1',
    chapterId: 26,
    topic: 'Double-Entry Bookkeeping',
    question: 'In financial payment systems, what is the fundamental invariant of Double-Entry Bookkeeping?',
    options: [
      'All transactions must complete in under 5 milliseconds.',
      'The sum of all debit entries and credit entries in any transaction must equal zero (Debits = Credits).',
      'Payments must always use MySQL rather than NoSQL.',
      'Customers must be charged twice to ensure payment verification.'
    ],
    correctIndex: 1,
    explanation: 'In double-entry bookkeeping, money cannot appear or disappear. Every movement of funds is recorded as a debit to one account and a credit to another, ensuring the ledger always balances to 0.',
    difficulty: 'Medium'
  },
  {
    id: 'q26-2',
    chapterId: 26,
    topic: 'Idempotency Keys',
    question: 'How does a Payment Service guarantee a customer is never charged twice when a mobile client retries a timed-out `POST /payments` request?',
    options: [
      'It ignores all retries for 24 hours.',
      'The client generates a unique UUID Idempotency Key per checkout attempt; the server persists/locks on that key and returns the original result on retries.',
      'It uses HTTP 302 redirects.',
      'It checks if the user\'s name changed.'
    ],
    correctIndex: 1,
    explanation: 'Idempotency keys make payment execution safe under at-least-once network retries—an identical key returns the cached outcome instead of hitting the PSP again.',
    difficulty: 'Easy'
  },
  {
    id: 'q26-3',
    chapterId: 26,
    topic: 'Asynchronous Reconciliation',
    question: 'Why are daily/hourly Reconciliation jobs mandatory even when your Payment Service uses synchronous PSP webhooks?',
    options: [
      'To delete old payment records.',
      'Webhooks can be dropped, delayed, or mismatched during outages; comparing internal ledgers against PSP settlement files catches and resolves discrepancies.',
      'Reconciliation replaces encryption.',
      'To bypass PCI-DSS compliance.'
    ],
    correctIndex: 1,
    explanation: 'External banking/PSP networks are eventually consistent. Automated reconciliation detects missing webhooks, partial settlements, and ledger drift.',
    difficulty: 'Medium'
  },
  {
    id: 'q26-4',
    chapterId: 26,
    topic: 'Immutable Ledger Design',
    question: 'When a customer receives a refund for an earlier settled payment, how should a compliant double-entry ledger record it?',
    options: [
      'Run `DELETE FROM ledger_entries WHERE payment_id = ...`.',
      'Overwrite the original debit row amount to 0.',
      'Append new compensating reversing entries (crediting buyer, debiting merchant) so the audit history remains 100% immutable.',
      'Clear the Redis cache.'
    ],
    correctIndex: 2,
    explanation: 'Financial ledgers are strictly append-only; corrections and refunds are recorded as new offsetting transactions to preserve a complete audit trail.',
    difficulty: 'Hard'
  },

  // =========================================================================
  // CHAPTER 27: Digital Wallet
  // =========================================================================
  {
    id: 'q27-1',
    chapterId: 27,
    topic: 'High-Throughput State Machine',
    question: 'Why do high-TPS digital wallets (like TigerBeetle / LMAX patterns) move hot balance validation into partitioned single-threaded in-memory Raft state machines instead of SQL 2PC?',
    options: [
      'SQL cannot store currency values.',
      'Distributed 2PC across SQL shards caps out around a few thousand TPS due to lock contention, whereas single-threaded partitioned state machines execute lock-free at 100k–1M+ TPS.',
      'Raft requires no disk persistence.',
      'In-memory state machines skip balance checks.'
    ],
    correctIndex: 1,
    explanation: 'Eliminating cross-node lock contention via deterministic partitioned state machines + Raft WAL replication achieves orders-of-magnitude higher throughput with strong durability.',
    difficulty: 'Hard'
  },
  {
    id: 'q27-2',
    chapterId: 27,
    topic: 'Event Sourcing Replay',
    question: 'In an Event-Sourced wallet architecture, what is the source of truth for an account\'s balance?',
    options: [
      'A mutable `balance` integer cached only in the browser.',
      'An immutable, ordered log of all transaction events (deposits, transfers, holds) from which current state and snapshots are deterministically derived.',
      'The latest DNS record.',
      'A non-replicated Redis string.'
    ],
    correctIndex: 1,
    explanation: 'Event sourcing records every state transition as an immutable event, enabling exact point-in-time auditing, deterministic recovery, and CQRS projections.',
    difficulty: 'Medium'
  },
  {
    id: 'q27-3',
    chapterId: 27,
    topic: 'CQRS Separation',
    question: 'What role does CQRS (Command Query Responsibility Segregation) play in a Digital Wallet?',
    options: [
      'It merges read queries into the single-threaded write sequencer.',
      'It separates the strict write/command state machine from horizontally scaled read projections (transaction history, search, analytics).',
      'It disables Raft consensus on writes.',
      'It forces read queries to acquire write locks.'
    ],
    correctIndex: 1,
    explanation: 'CQRS keeps the hot write path ultra-fast and uncluttered while serving rich user history queries from asynchronously updated read replicas/views.',
    difficulty: 'Medium'
  },
  {
    id: 'q27-4',
    chapterId: 27,
    topic: 'Preventing Negative Balances',
    question: 'How does partitioning accounts across Raft groups guarantee a user cannot double-spend the same $100 via two concurrent transfer requests?',
    options: [
      'By relying on eventual consistency.',
      'Both transfer commands route to the same account partition where the single-threaded state machine processes them sequentially—the second sees $0 and rejects.',
      'By running a weekly cron job.',
      'By using HTTP 302 redirects.'
    ],
    correctIndex: 1,
    explanation: 'Serializing commands per partition eliminates concurrent read-modify-write races without distributed locks.',
    difficulty: 'Easy'
  },

  // =========================================================================
  // CHAPTER 28: Stock Exchange (Matching Engine)
  // =========================================================================
  {
    id: 'q28-1',
    chapterId: 28,
    topic: 'Single-Threaded Determinism',
    question: 'Why do ultra-low latency stock exchange matching engines run on a single CPU thread with a deterministic sequencer rather than multi-threaded worker pools?',
    options: [
      'Single threads run 100x faster than GPUs.',
      'Single-threaded execution with a deterministic sequencer eliminates thread lock contention, race conditions, and ensures 100% reproducible order matching.',
      'Stock exchanges only trade one stock at a time.',
      'Single threads use less electricity.'
    ],
    correctIndex: 1,
    explanation: 'In financial trading, locks and mutexes introduce unpredictable latency spikes (jitter). A single-threaded sequencer processes orders strictly in FIFO price-time priority with microsecond predictability.',
    difficulty: 'Hard'
  },
  {
    id: 'q28-2',
    chapterId: 28,
    topic: 'Order Book Data Structures',
    question: 'Which in-memory data structure pairing enables O(1) best bid/ask access, O(1) order cancellation by ID, and FIFO matching at each price level?',
    options: [
      'A single unsorted array scanned linearly.',
      'A HashMap (`order_id -> node`) + Balanced Tree/Price-Level Map pointing to Doubly Linked Lists of orders per price level.',
      'A MySQL table with `LIKE` queries.',
      'A Bloom filter.'
    ],
    correctIndex: 1,
    explanation: 'A HashMap gives O(1) lookup for cancel/modify, Doubly Linked Lists preserve O(1) FIFO queue removal, and sorted price maps maintain best bid/ask.',
    difficulty: 'Hard'
  },
  {
    id: 'q28-3',
    chapterId: 28,
    topic: 'Deterministic Sequencer & Failover',
    question: 'If a primary Matching Engine crashes mid-trading day, how does the warm standby replica take over with the exact identical Order Book state?',
    options: [
      'It asks traders to re-type all open orders.',
      'Both primary and standby consume the exact same deterministic, sequence-numbered input event stream from the Sequencer.',
      'It copies browser cookies from clients.',
      'It runs a Web Crawler.'
    ],
    correctIndex: 1,
    explanation: 'Because the Matching Engine is 100% deterministic and consumes an ordered sequencer log, replaying the exact same inputs yields the exact bit-for-bit identical order book.',
    difficulty: 'Medium'
  },
  {
    id: 'q28-4',
    chapterId: 28,
    topic: 'Market Data Broadcast',
    question: 'Why do exchanges broadcast real-time Level 1/Level 2 market data feeds using UDP Multicast rather than individual TCP connections inside the matching loop?',
    options: [
      'TCP cannot send numbers.',
      'UDP Multicast publishes a single market data packet once to thousands of subscribers simultaneously without TCP ACK backpressure stalling the matching engine.',
      'UDP guarantees encrypted delivery.',
      'Multicast stores trades permanently in S3.'
    ],
    correctIndex: 1,
    explanation: 'A slow TCP consumer cannot be allowed to block the matching core; UDP multicast + ring buffers broadcast price ticks at wire speed with minimal jitter.',
    difficulty: 'Medium'
  }
];
