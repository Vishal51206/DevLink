// Fictional demo profiles. The ID is also the tile number in the portrait sheet.
export const people = [
  ['Aarav Mehta','Hyderabad','Street photography','Badminton','Travel'],
  ['Riya Shah','Mumbai','Live music','Photography','Yoga'],
  ['Kabir Singh','Hyderabad','Cricket','Travel','Coffee'],
  ['Meera Iyer','Chennai','Photography','Painting','Coffee'],
  ['Dev Patel','Pune','Cycling','Movies','Travel'],
  ['Ananya Rao','Hyderabad','Photography','Travel','Live music'],
  ['Arjun Nair','Bengaluru','Football','Gaming','Live music'],
  ['Ishita Das','Mumbai','Reading','Travel','Running'],
  ['Rohan Kapoor','Hyderabad','Cricket','Hiking','Photography'],
  ['Zoya Ali','Chennai','Cooking','Travel','Yoga'],
  ['Aditya Verma','Delhi','Coffee','Gaming','Hiking'],
  ['Kavya Reddy','Hyderabad','Dance','Movies','Swimming'],
  ['Neel Joshi','Pune','Sketching','Movies','Coffee'],
  ['Tara Sen','Kolkata','Reading','Dance','Art'],
  ['Yash Kumar','Bengaluru','Travel','Coding','Chess'],
  ['Nisha Roy','Kolkata','Reading','Live music','Yoga'],
  ['Omar Khan','Delhi','Cricket','Travel','Gaming'],
  ['Aditi Jain','Hyderabad','Photography','Movies','Painting'],
  ['Vikram Rao','Chennai','Coffee','Running','Swimming'],
  ['Sneha Menon','Bengaluru','Painting','Cycling','Dance'],
  ['Dhruv Bhat','Mumbai','Movies','Painting','Travel'],
  ['Diya Bose','Kolkata','Reading','Theatre','Poetry'],
  ['Aryan Jain','Delhi','Cycling','Coffee','Travel'],
  ['Maya Gupta','Pune','Reading','Photography','Art'],
  ['Sam Thomas','Kochi','Chess','Reading','Cycling']
].map(([name,city,...interests],i) => ({id:i+1,name,city,interests}))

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
