// Fictional demo profiles. The ID is also the tile number in the portrait sheet.
// Project descriptions are sample portfolio evidence, not verified credentials.
const directory = [
 ['Aarav Mehta','Backend Developer','Hyderabad','Java,Spring Boot,MySQL','SeatFlow','Built a ticket reservation API with hold expiry and an inventory ledger.'],
 ['Riya Shah','Frontend Developer','Mumbai','Vue,JavaScript,CSS','City Walks','Created an accessible city guide with responsive route cards.'],
 ['Kabir Singh','Backend Developer','Hyderabad','Node.js,Express,MongoDB','ParcelWatch','Built a tracking API and a delivery event timeline.'],
 ['Meera Iyer','Product Designer','Chennai','Figma,UI Design,CSS','Study Space','Designed an accessible library seat booking flow.'],
 ['Dev Patel','DevOps Engineer','Pune','Docker,AWS,Python','DeployKit','Automated staging deployments and container health checks.'],
 ['Ananya Rao','Frontend Developer','Hyderabad','React,TypeScript,Tailwind CSS','Canvas Notes','Built a collaborative notes editor in React with live cursors and offline drafts.'],
 ['Arjun Nair','Full Stack Developer','Bengaluru','Node.js,React,MongoDB','PairPad','Created a shared coding workspace with React rooms and a Node.js event server.'],
 ['Ishita Das','Machine Learning Engineer','Mumbai','Python,PyTorch,FastAPI','Leaf Lens','Trained a plant image classifier and served predictions through FastAPI.'],
 ['Rohan Kapoor','Backend Developer','Hyderabad','Java,Spring Boot,PostgreSQL','Order Queue','Designed a retryable order processor with idempotent payments.'],
 ['Zoya Ali','Mobile Developer','Chennai','Flutter,Dart,Firebase','Trail Log','Built an offline-first mobile journal with background sync.'],
 ['Aditya Verma','Frontend Developer','Delhi','React,Next.js,TypeScript','Open Shelf','Created a searchable book exchange with React and server-rendered book pages.'],
 ['Kavya Reddy','Product Designer','Hyderabad','Figma,UI Design,React','ColorCheck','Prototyped and coded a React contrast checker for design teams.'],
 ['Neel Joshi','DevOps Engineer','Pune','Docker,Kubernetes,AWS','Cluster View','Developed deployment templates and a cluster metrics dashboard.'],
 ['Tara Sen','Data Analyst','Kolkata','Python,SQL,Tableau','Route Patterns','Analyzed travel times and visualized neighborhood transit gaps.'],
 ['Yash Kumar','Full Stack Developer','Bengaluru','Vue,Node.js,PostgreSQL','Team Track','Implemented sprint planning boards with real-time assignments.'],
 ['Nisha Roy','Frontend Developer','Kolkata','React,JavaScript,CSS','Stage List','Made an interactive concert calendar with React filters.'],
 ['Omar Khan','Backend Developer','Delhi','Go,Redis,Docker','Cache Lab','Developed a caching layer for a multiplayer leaderboard.'],
 ['Aditi Jain','Mobile Developer','Hyderabad','Kotlin,Firebase,Figma','Shop Nearby','Built a local shopping list app for Android.'],
 ['Vikram Rao','Data Engineer','Chennai','Python,SQL,AWS','Stream Meter','Built a data pipeline to aggregate energy usage.'],
 ['Sneha Menon','Frontend Developer','Bengaluru','React,TypeScript,Figma','Room Planner','Implemented drag-and-drop room layouts in React.'],
 ['Dhruv Bhat','Game Developer','Mumbai','Unity,C#,Blender','Drift Track','Created a local multiplayer racing prototype and track assets.'],
 ['Diya Bose','Product Designer','Kolkata','Figma,CSS,UI Design','Quiet Hours','Designed a focus timer with low-distraction controls.'],
 ['Aryan Jain','Full Stack Developer','Delhi','Next.js,React,Node.js','Team Index','Built a searchable developer directory for local meetups.'],
 ['Maya Gupta','Mobile Developer','Pune','Flutter,Firebase,Dart','Travel Fund','Created a shared trip budget with expense categories.'],
 ['Sam Thomas','Backend Developer','Kochi','Java,Spring Boot,Redis','Tiny Links','Developed a short-link service with click analytics.']
]
export const people = directory.map(([name,role,city,skills,title,description],i) =>
  ({id:i+1, name,role,city,skills:skills.split(','),available:![5,8,12,15,18,21].includes(i+1),project:{title,description}}))

// A triangle, repeated two-hop endpoints, a third-hop layer, a separate
// component and an isolated account make useful demo cases.
export const edges = [
  [1,2],[1,3],[1,4],[1,5],[2,3],
  [6,2],[6,3],[6,4],[6,5], [7,2],[7,3],[7,4], [8,2],[8,3],[8,5],
  [9,3],[9,5], [10,4],[10,5], [11,2],[11,4],
  [12,5],[13,3],[14,2],[15,4],
  [6,7],[6,10],[6,16],[6,17],[7,9],[7,16],[7,18],[8,11],[8,19],
  [9,12],[9,20],[10,13],[11,14],[12,14],[13,15],[15,21],
  [16,17],[17,18],[18,19],[19,20],[20,21],
  [22,23],[23,24]
]
