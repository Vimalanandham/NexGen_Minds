/* -------------------------------------------------------
   Mini World – Bus Routes Definition
--------------------------------------------------------
   • Grid: 7 × 5 (35 stops)
   • Total buses: 25
   • ALL data is Mini-World only
   • Occupancy is STATIC, NO Math.random()
-------------------------------------------------------- */

export interface BusRoute {
  id: number;
  name: string;
  driver: string;
  conductor: string;
  phone: string;
  seatingCapacity: number;
  routeStops: number[];
  occupancyByStop: Record<number, number>; // FIXED, NO RANDOM
  costPerStop: number;      // ₹ per stop
  timePerStop: number;      // minutes per stop
}

/* -------------------------------------------------------
   25 Predefined Bus Routes with FIXED occupancy
-------------------------------------------------------- */

export const BUS_ROUTES: BusRoute[] = [
  {
    id: 1,
    name: "TN-40",
    driver: "Ravi Kumar",
    conductor: "Suresh",
    phone: "9XXXXXXXXX",
    seatingCapacity: 15,
    routeStops: [9, 10, 17, 18, 19, 26, 33, 34, 35],
    occupancyByStop: {
      9: 0, 10: 6, 17: 9, 18: 17, 19: 20, 26: 23, 33: 21, 34: 15, 35: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 2,
    name: "TN-41",
    driver: "Manoj",
    conductor: "Ramesh",
    phone: "9XXXXXXXXX",
    seatingCapacity: 20,
    routeStops: [3, 4, 5, 7, 14, 13, 12, 19, 26, 33, 34, 35],
    occupancyByStop: {
      3: 0, 4: 10, 5: 12, 7: 17, 14: 23, 13: 28, 12: 22, 19: 30,
      26: 37, 33: 22, 34: 14, 35: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 3,
    name: "TN-42",
    driver: "Arun",
    conductor: "Kannan",
    phone: "9XXXXXXXXX",
    seatingCapacity: 18,
    routeStops: [1, 8, 15, 16, 17, 18, 25, 32, 33, 34],
    occupancyByStop: {
      1: 0, 8: 5, 15: 8, 16: 12, 17: 15, 18: 18, 25: 22, 32: 19, 33: 14, 34: 0
    },
    costPerStop: 3,
    timePerStop: 1,
  },

  {
    id: 4,
    name: "TN-43",
    driver: "Vijay",
    conductor: "Prakash",
    phone: "9XXXXXXXXX",
    seatingCapacity: 22,
    routeStops: [2, 9, 10, 11, 18, 19, 20, 27, 28, 35],
    occupancyByStop: {
      2: 0, 9: 8, 10: 11, 11: 14, 18: 19, 19: 24, 20: 28, 27: 25, 28: 18, 35: 0
    },
    costPerStop: 3,
    timePerStop: 2,
  },

  {
    id: 5,
    name: "TN-44",
    driver: "Santhosh",
    conductor: "Gopal",
    phone: "9XXXXXXXXX",
    seatingCapacity: 16,
    routeStops: [4, 5, 6, 13, 20, 21, 28, 29, 30],
    occupancyByStop: {
      4: 0, 5: 7, 6: 9, 13: 13, 20: 16, 21: 19, 28: 15, 29: 10, 30: 0
    },
    costPerStop: 4,
    timePerStop: 2,
  },

  {
    id: 6,
    name: "TN-45",
    driver: "Karthik",
    conductor: "Murugan",
    phone: "9XXXXXXXXX",
    seatingCapacity: 25,
    routeStops: [1, 2, 3, 4, 11, 12, 13, 20, 27, 34, 35],
    occupancyByStop: {
      1: 0, 2: 9, 3: 12, 4: 16, 11: 20, 12: 24, 13: 28, 20: 32, 27: 27, 34: 19, 35: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 7,
    name: "TN-46",
    driver: "Rajesh",
    conductor: "Balaji",
    phone: "9XXXXXXXXX",
    seatingCapacity: 19,
    routeStops: [6, 7, 14, 21, 22, 23, 30, 31, 32],
    occupancyByStop: {
      6: 0, 7: 6, 14: 10, 21: 13, 22: 15, 23: 18, 30: 14, 31: 9, 32: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 8,
    name: "TN-47",
    driver: "Deepak",
    conductor: "Srinivas",
    phone: "9XXXXXXXXX",
    seatingCapacity: 21,
    routeStops: [5, 12, 19, 20, 21, 28, 29, 30, 31],
    occupancyByStop: {
      5: 0, 12: 8, 19: 11, 20: 14, 21: 17, 28: 20, 29: 16, 30: 12, 31: 0
    },
    costPerStop: 3,
    timePerStop: 1,
  },

  {
    id: 9,
    name: "TN-48",
    driver: "Mohan",
    conductor: "Venkat",
    phone: "9XXXXXXXXX",
    seatingCapacity: 17,
    routeStops: [8, 9, 16, 17, 18, 25, 26, 27, 34],
    occupancyByStop: {
      8: 0, 9: 5, 16: 8, 17: 11, 18: 13, 25: 16, 26: 14, 27: 10, 34: 0
    },
    costPerStop: 3,
    timePerStop: 2,
  },

  {
    id: 10,
    name: "TN-49",
    driver: "Anand",
    conductor: "Chandru",
    phone: "9XXXXXXXXX",
    seatingCapacity: 24,
    routeStops: [10, 11, 12, 19, 26, 33, 34, 35],
    occupancyByStop: {
      10: 0, 11: 10, 12: 13, 19: 17, 26: 21, 33: 19, 34: 14, 35: 0
    },
    costPerStop: 4,
    timePerStop: 2,
  },

  {
    id: 11,
    name: "TN-50",
    driver: "Raghu",
    conductor: "Murali",
    phone: "9XXXXXXXXX",
    seatingCapacity: 20,
    routeStops: [13, 14, 15, 22, 23, 24, 31, 32, 33],
    occupancyByStop: {
      13: 0, 14: 7, 15: 10, 22: 13, 23: 15, 24: 18, 31: 15, 32: 11, 33: 0
    },
    costPerStop: 4,
    timePerStop: 2,
  },

  {
    id: 12,
    name: "TN-51",
    driver: "Ganesh",
    conductor: "Babu",
    phone: "9XXXXXXXXX",
    seatingCapacity: 23,
    routeStops: [7, 14, 21, 28, 29, 30, 31, 32, 33, 34, 35],
    occupancyByStop: {
      7: 0, 14: 8, 21: 12, 28: 16, 29: 19, 30: 22, 31: 25, 32: 21, 33: 17, 34: 12, 35: 0
    },
    costPerStop: 5,
    timePerStop: 2,
  },

  {
    id: 13,
    name: "TN-52",
    driver: "Suresh",
    conductor: "Kumar",
    phone: "9XXXXXXXXX",
    seatingCapacity: 18,
    routeStops: [1, 9, 17, 25, 33, 34, 35],
    occupancyByStop: {
      1: 0, 9: 6, 17: 9, 25: 13, 33: 16, 34: 12, 35: 0
    },
    costPerStop: 3,
    timePerStop: 2,
  },

  {
    id: 14,
    name: "TN-53",
    driver: "Pavan",
    conductor: "Raju",
    phone: "9XXXXXXXXX",
    seatingCapacity: 22,
    routeStops: [7, 13, 19, 25, 29, 30, 31],
    occupancyByStop: {
      7: 0, 13: 9, 19: 12, 25: 16, 29: 19, 30: 15, 31: 0
    },
    costPerStop: 3,
    timePerStop: 2,
  },

  {
    id: 15,
    name: "TN-54",
    driver: "Naveen",
    conductor: "Satish",
    phone: "9XXXXXXXXX",
    seatingCapacity: 19,
    routeStops: [2, 10, 18, 26, 34, 35],
    occupancyByStop: {
      2: 0, 10: 7, 18: 10, 26: 13, 34: 11, 35: 0
    },
    costPerStop: 4,
    timePerStop: 2,
  },

  {
    id: 16,
    name: "TN-55",
    driver: "Madhav",
    conductor: "Raghav",
    phone: "9XXXXXXXXX",
    seatingCapacity: 21,
    routeStops: [6, 12, 18, 24, 30, 31, 32],
    occupancyByStop: {
      6: 0, 12: 8, 18: 11, 24: 14, 30: 17, 31: 13, 32: 0
    },
    costPerStop: 4,
    timePerStop: 3,
  },

  {
    id: 17,
    name: "TN-56",
    driver: "Vinod",
    conductor: "Ajay",
    phone: "9XXXXXXXXX",
    seatingCapacity: 16,
    routeStops: [3, 4, 11, 18, 25, 26, 27],
    occupancyByStop: {
      3: 0, 4: 5, 11: 8, 18: 11, 25: 14, 26: 12, 27: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 18,
    name: "TN-57",
    driver: "Bala",
    conductor: "Dinesh",
    phone: "9XXXXXXXXX",
    seatingCapacity: 20,
    routeStops: [5, 4, 11, 10, 17, 18, 19],
    occupancyByStop: {
      5: 0, 4: 6, 11: 9, 10: 11, 17: 14, 18: 17, 19: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 19,
    name: "TN-58",
    driver: "Harish",
    conductor: "Manish",
    phone: "9XXXXXXXXX",
    seatingCapacity: 23,
    routeStops: [8, 9, 16, 17, 24, 25, 26],
    occupancyByStop: {
      8: 0, 9: 7, 16: 10, 17: 13, 24: 16, 25: 19, 26: 0
    },
    costPerStop: 3,
    timePerStop: 1,
  },

  {
    id: 20,
    name: "TN-59",
    driver: "Rohan",
    conductor: "Vishal",
    phone: "9XXXXXXXXX",
    seatingCapacity: 18,
    routeStops: [12, 11, 18, 19, 26, 27, 28],
    occupancyByStop: {
      12: 0, 11: 5, 18: 8, 19: 11, 26: 14, 27: 12, 28: 0
    },
    costPerStop: 3,
    timePerStop: 2,
  },

  {
    id: 21,
    name: "TN-60",
    driver: "Tarun",
    conductor: "Sachin",
    phone: "9XXXXXXXXX",
    seatingCapacity: 25,
    routeStops: [14, 13, 20, 19, 26, 27, 28],
    occupancyByStop: {
      14: 0, 13: 8, 20: 11, 19: 14, 26: 17, 27: 20, 28: 0
    },
    costPerStop: 4,
    timePerStop: 2,
  },

  {
    id: 22,
    name: "TN-61",
    driver: "Amit",
    conductor: "Ritesh",
    phone: "9XXXXXXXXX",
    seatingCapacity: 17,
    routeStops: [15, 16, 23, 24, 31, 32, 33],
    occupancyByStop: {
      15: 0, 16: 5, 23: 8, 24: 11, 31: 13, 32: 10, 33: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 23,
    name: "TN-62",
    driver: "Sameer",
    conductor: "Abhishek",
    phone: "9XXXXXXXXX",
    seatingCapacity: 22,
    routeStops: [21, 20, 27, 26, 33, 34, 35],
    occupancyByStop: {
      21: 0, 20: 7, 27: 10, 26: 13, 33: 16, 34: 13, 35: 0
    },
    costPerStop: 4,
    timePerStop: 2,
  },

  {
    id: 24,
    name: "TN-63",
    driver: "Rahul",
    conductor: "Neeraj",
    phone: "9XXXXXXXXX",
    seatingCapacity: 19,
    routeStops: [22, 23, 24, 25, 26, 27, 28],
    occupancyByStop: {
      22: 0, 23: 6, 24: 9, 25: 12, 26: 15, 27: 13, 28: 0
    },
    costPerStop: 2,
    timePerStop: 1,
  },

  {
    id: 25,
    name: "TN-64",
    driver: "Kiran",
    conductor: "Ashok",
    phone: "9XXXXXXXXX",
    seatingCapacity: 24,
    routeStops: [29, 30, 31, 32, 33, 34, 35],
    occupancyByStop: {
      29: 0, 30: 8, 31: 11, 32: 14, 33: 17, 34: 20, 35: 0
    },
    costPerStop: 3,
    timePerStop: 1,
  },
];

/* -------------------------------------------------------
   Helper function to get occupancy at specific stop
-------------------------------------------------------- */
export function getOccupancyAtStop(bus: BusRoute, stopId: number): number {
  return bus.occupancyByStop[stopId] || 0;
}