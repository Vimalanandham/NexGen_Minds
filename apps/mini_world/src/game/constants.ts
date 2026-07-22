import { BusRouteStop } from './types';

export const GRID_WIDTH = 7;
export const GRID_HEIGHT = 5;
export const CELL_SIZE = 100;
export const ROAD_WIDTH = 40;

export const TRAFFIC_RED_DURATION = 20000; // 20 seconds
export const TRAFFIC_GREEN_DURATION = 20000;
export const TRAFFIC_YELLOW_DURATION = 3000;

export const VEHICLE_SPEED = 2;
export const PERSON_SPEED = 1;
export const BUS_SPEED = 0.8; // Reduced speed for slower buses

export const BUS_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
  '#14b8a6', '#a855f7', '#0ea5e9', '#eab308', '#d946ef',
  '#10b981', '#f43f5e', '#0891b2', '#7c3aed', '#059669',
  '#db2777', '#2563eb', '#16a34a', '#dc2626', '#9333ea'
];

export const CAR_COLORS = [
  '#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
  '#14b8a6', '#a855f7', '#0ea5e9', '#eab308', '#d946ef',
  '#10b981', '#f43f5e', '#0891b2', '#9333ea', '#059669'
];

export const BIKE_COLORS = [
  '#f97316', '#8b5cf6', '#06b6d4', '#22c55e', '#ef4444',
  '#ec4899', '#3b82f6', '#84cc16', '#f59e0b', '#6366f1',
  '#14b8a6', '#a855f7', '#0ea5e9', '#eab308', '#d946ef'
];

// Bus routes data - stopId(expectedOccupancy)
// Format: {stopId: stop number, expectedOccupancy: passengers at this stop}
export const BUS_ROUTES: { name: string; capacity: number; route: BusRouteStop[] }[] = [
  // 1) TN-40 Seating Capacity:15 - 9(0)-10(6)-17(9)-18(17)-19(20)-26(23)-33(21)-34(15)-35(0)
  { 
    name: 'TN-40', 
    capacity: 15, 
    route: [
      {stopId: 9, expectedOccupancy: 0}, 
      {stopId: 10, expectedOccupancy: 6}, 
      {stopId: 17, expectedOccupancy: 9}, 
      {stopId: 18, expectedOccupancy: 17}, 
      {stopId: 19, expectedOccupancy: 20}, 
      {stopId: 26, expectedOccupancy: 23}, 
      {stopId: 33, expectedOccupancy: 21}, 
      {stopId: 34, expectedOccupancy: 15}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 2) TN-41 Seating Capacity:20 - 3(0)-4(10)-5(12)-7(17)-14(23)-13(28)-12(22)-19(30)-26(37)-33(22)-34(14)-35(0)
  { 
    name: 'TN-41', 
    capacity: 20, 
    route: [
      {stopId: 3, expectedOccupancy: 0}, 
      {stopId: 4, expectedOccupancy: 10}, 
      {stopId: 5, expectedOccupancy: 12}, 
      {stopId: 7, expectedOccupancy: 17}, 
      {stopId: 14, expectedOccupancy: 23}, 
      {stopId: 13, expectedOccupancy: 28}, 
      {stopId: 12, expectedOccupancy: 22}, 
      {stopId: 19, expectedOccupancy: 30}, 
      {stopId: 26, expectedOccupancy: 37}, 
      {stopId: 33, expectedOccupancy: 22}, 
      {stopId: 34, expectedOccupancy: 14}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 3) TN-42 Seating Capacity:20 - 35(0)-28(8)-21(11)-14(19)-7(26)-6(40)-5(33)-4(37)-3(21)-2(13)-1(0)
  { 
    name: 'TN-42', 
    capacity: 20, 
    route: [
      {stopId: 35, expectedOccupancy: 0}, 
      {stopId: 28, expectedOccupancy: 8}, 
      {stopId: 21, expectedOccupancy: 11}, 
      {stopId: 14, expectedOccupancy: 19}, 
      {stopId: 7, expectedOccupancy: 26}, 
      {stopId: 6, expectedOccupancy: 40}, 
      {stopId: 5, expectedOccupancy: 33}, 
      {stopId: 4, expectedOccupancy: 37}, 
      {stopId: 3, expectedOccupancy: 21}, 
      {stopId: 2, expectedOccupancy: 13}, 
      {stopId: 1, expectedOccupancy: 0}
    ] 
  },
  
  // 4) TN-43 Seating Capacity:20 - 1(0)-8(23)-15(17)-22(16)-29(19)-30(15)-31(25)-32(21)-33(14)-34(6)-35(0)
  { 
    name: 'TN-43', 
    capacity: 20, 
    route: [
      {stopId: 1, expectedOccupancy: 0}, 
      {stopId: 8, expectedOccupancy: 23}, 
      {stopId: 15, expectedOccupancy: 17}, 
      {stopId: 22, expectedOccupancy: 16}, 
      {stopId: 29, expectedOccupancy: 19}, 
      {stopId: 30, expectedOccupancy: 15}, 
      {stopId: 31, expectedOccupancy: 25}, 
      {stopId: 32, expectedOccupancy: 21}, 
      {stopId: 33, expectedOccupancy: 14}, 
      {stopId: 34, expectedOccupancy: 6}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 5) TN-44 Seating Capacity:15 - 35(0)-34(23)-33(19)-32(25)-25(22)-18(16)-11(13)-4(18)-3(20)-2(13)-1(0)
  { 
    name: 'TN-44', 
    capacity: 15, 
    route: [
      {stopId: 35, expectedOccupancy: 0}, 
      {stopId: 34, expectedOccupancy: 23}, 
      {stopId: 33, expectedOccupancy: 19}, 
      {stopId: 32, expectedOccupancy: 25}, 
      {stopId: 25, expectedOccupancy: 22}, 
      {stopId: 18, expectedOccupancy: 16}, 
      {stopId: 11, expectedOccupancy: 13}, 
      {stopId: 4, expectedOccupancy: 18}, 
      {stopId: 3, expectedOccupancy: 20}, 
      {stopId: 2, expectedOccupancy: 13}, 
      {stopId: 1, expectedOccupancy: 0}
    ] 
  },
  
  // 6) TN-45 Seating Capacity:15 - 29(0)-22(19)-23(21)-24(17)-25(23)-26(18)-27(16)-28(9)-35(0)
  { 
    name: 'TN-45', 
    capacity: 15, 
    route: [
      {stopId: 29, expectedOccupancy: 0}, 
      {stopId: 22, expectedOccupancy: 19}, 
      {stopId: 23, expectedOccupancy: 21}, 
      {stopId: 24, expectedOccupancy: 17}, 
      {stopId: 25, expectedOccupancy: 23}, 
      {stopId: 26, expectedOccupancy: 18}, 
      {stopId: 27, expectedOccupancy: 16}, 
      {stopId: 28, expectedOccupancy: 9}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 7) TN-46 Seating Capacity:10 - 17(0)-18(23)-25(19)-32(25)-33(22)-34(16)-35(0)
  { 
    name: 'TN-46', 
    capacity: 10, 
    route: [
      {stopId: 17, expectedOccupancy: 0}, 
      {stopId: 18, expectedOccupancy: 23}, 
      {stopId: 25, expectedOccupancy: 19}, 
      {stopId: 32, expectedOccupancy: 25}, 
      {stopId: 33, expectedOccupancy: 22}, 
      {stopId: 34, expectedOccupancy: 16}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 8) TN-47 Seating Capacity:20 - 1(0)-8(11)-9(19)-16(23)-17(16)-24(19)-31(24)-32(18)-33(20)-34(13)-35(0)
  { 
    name: 'TN-47', 
    capacity: 20, 
    route: [
      {stopId: 1, expectedOccupancy: 0}, 
      {stopId: 8, expectedOccupancy: 11}, 
      {stopId: 9, expectedOccupancy: 19}, 
      {stopId: 16, expectedOccupancy: 23}, 
      {stopId: 17, expectedOccupancy: 16}, 
      {stopId: 24, expectedOccupancy: 19}, 
      {stopId: 31, expectedOccupancy: 24}, 
      {stopId: 32, expectedOccupancy: 18}, 
      {stopId: 33, expectedOccupancy: 20}, 
      {stopId: 34, expectedOccupancy: 13}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 9) TN-48 Seating Capacity:20 - 29(0)-30(15)-23(25)-24(23)-17(19)-10(21)-3(24)-4(18)-5(20)-6(13)-7(0)
  { 
    name: 'TN-48', 
    capacity: 20, 
    route: [
      {stopId: 29, expectedOccupancy: 0}, 
      {stopId: 30, expectedOccupancy: 15}, 
      {stopId: 23, expectedOccupancy: 25}, 
      {stopId: 24, expectedOccupancy: 23}, 
      {stopId: 17, expectedOccupancy: 19}, 
      {stopId: 10, expectedOccupancy: 21}, 
      {stopId: 3, expectedOccupancy: 24}, 
      {stopId: 4, expectedOccupancy: 18}, 
      {stopId: 5, expectedOccupancy: 20}, 
      {stopId: 6, expectedOccupancy: 13}, 
      {stopId: 7, expectedOccupancy: 0}
    ] 
  },
  
  // 10) TN-49 Seating Capacity:20 - 1(0)-8(14)-9(18)-16(23)-17(16)-24(13)-25(19)-26(16)-27(14)-34(9)-35(0)
  { 
    name: 'TN-49', 
    capacity: 20, 
    route: [
      {stopId: 1, expectedOccupancy: 0}, 
      {stopId: 8, expectedOccupancy: 14}, 
      {stopId: 9, expectedOccupancy: 18}, 
      {stopId: 16, expectedOccupancy: 23}, 
      {stopId: 17, expectedOccupancy: 16}, 
      {stopId: 24, expectedOccupancy: 13}, 
      {stopId: 25, expectedOccupancy: 19}, 
      {stopId: 26, expectedOccupancy: 16}, 
      {stopId: 27, expectedOccupancy: 14}, 
      {stopId: 34, expectedOccupancy: 9}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 11) TN-50 Seating Capacity:15 - 29(0)-22(14)-15(18)-18(23)-1(16)-2(13)-3(19)-4(16)-5(14)-6(9)-7(0)
  { 
    name: 'TN-50', 
    capacity: 15, 
    route: [
      {stopId: 29, expectedOccupancy: 0}, 
      {stopId: 22, expectedOccupancy: 14}, 
      {stopId: 15, expectedOccupancy: 18}, 
      {stopId: 18, expectedOccupancy: 23}, 
      {stopId: 1, expectedOccupancy: 16}, 
      {stopId: 2, expectedOccupancy: 13}, 
      {stopId: 3, expectedOccupancy: 19}, 
      {stopId: 4, expectedOccupancy: 16}, 
      {stopId: 5, expectedOccupancy: 14}, 
      {stopId: 6, expectedOccupancy: 9}, 
      {stopId: 7, expectedOccupancy: 0}
    ] 
  },
  
  // 12) TN-51 Seating Capacity:20 - 4(0)-11(8)-18(17)-19(22)-20(25)-21(13)-28(19)-35(15)-34(6)-3(0)
  { 
    name: 'TN-51', 
    capacity: 20, 
    route: [
      {stopId: 4, expectedOccupancy: 0}, 
      {stopId: 11, expectedOccupancy: 8}, 
      {stopId: 18, expectedOccupancy: 17}, 
      {stopId: 19, expectedOccupancy: 22}, 
      {stopId: 20, expectedOccupancy: 25}, 
      {stopId: 21, expectedOccupancy: 13}, 
      {stopId: 28, expectedOccupancy: 19}, 
      {stopId: 35, expectedOccupancy: 15}, 
      {stopId: 34, expectedOccupancy: 6}, 
      {stopId: 3, expectedOccupancy: 0}
    ] 
  },
  
  // 13) TN-52 Seating Capacity:15 - 2(0)-9(14)-8(18)-15(23)-22(16)-23(13)-24(19)-31(16)-32(6)-33(0)
  { 
    name: 'TN-52', 
    capacity: 15, 
    route: [
      {stopId: 2, expectedOccupancy: 0}, 
      {stopId: 9, expectedOccupancy: 14}, 
      {stopId: 8, expectedOccupancy: 18}, 
      {stopId: 15, expectedOccupancy: 23}, 
      {stopId: 22, expectedOccupancy: 16}, 
      {stopId: 23, expectedOccupancy: 13}, 
      {stopId: 24, expectedOccupancy: 19}, 
      {stopId: 31, expectedOccupancy: 16}, 
      {stopId: 32, expectedOccupancy: 6}, 
      {stopId: 33, expectedOccupancy: 0}
    ] 
  },
  
  // 14) TN-53 Seating Capacity:20 - 5(0)-12(23)-11(17)-10(16)-9(19)-8(15)-15(25)-22(21)-29(14)-30(17)-31(11)-32(7)-33(0)
  { 
    name: 'TN-53', 
    capacity: 20, 
    route: [
      {stopId: 5, expectedOccupancy: 0}, 
      {stopId: 12, expectedOccupancy: 23}, 
      {stopId: 11, expectedOccupancy: 17}, 
      {stopId: 10, expectedOccupancy: 16}, 
      {stopId: 9, expectedOccupancy: 19}, 
      {stopId: 8, expectedOccupancy: 15}, 
      {stopId: 15, expectedOccupancy: 25}, 
      {stopId: 22, expectedOccupancy: 21}, 
      {stopId: 29, expectedOccupancy: 14}, 
      {stopId: 30, expectedOccupancy: 17}, 
      {stopId: 31, expectedOccupancy: 11}, 
      {stopId: 32, expectedOccupancy: 7}, 
      {stopId: 33, expectedOccupancy: 0}
    ] 
  },
  
  // 15) TN-54 Seating Capacity:20 - 1(0)-2(19)-3(21)-4(17)-11(23)-18(19)-25(16)-32(25)-33(21)-34(16)-35(0)
  { 
    name: 'TN-54', 
    capacity: 20, 
    route: [
      {stopId: 1, expectedOccupancy: 0}, 
      {stopId: 2, expectedOccupancy: 19}, 
      {stopId: 3, expectedOccupancy: 21}, 
      {stopId: 4, expectedOccupancy: 17}, 
      {stopId: 11, expectedOccupancy: 23}, 
      {stopId: 18, expectedOccupancy: 19}, 
      {stopId: 25, expectedOccupancy: 16}, 
      {stopId: 32, expectedOccupancy: 25}, 
      {stopId: 33, expectedOccupancy: 21}, 
      {stopId: 34, expectedOccupancy: 16}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 16) TN-55 Seating Capacity:20 - 1(0)-2(14)-3(18)-4(23)-11(16)-18(13)-25(19)-32(16)-33(14)-34(9)-35(0)
  { 
    name: 'TN-55', 
    capacity: 20, 
    route: [
      {stopId: 1, expectedOccupancy: 0}, 
      {stopId: 2, expectedOccupancy: 14}, 
      {stopId: 3, expectedOccupancy: 18}, 
      {stopId: 4, expectedOccupancy: 23}, 
      {stopId: 11, expectedOccupancy: 16}, 
      {stopId: 18, expectedOccupancy: 13}, 
      {stopId: 25, expectedOccupancy: 19}, 
      {stopId: 32, expectedOccupancy: 16}, 
      {stopId: 33, expectedOccupancy: 14}, 
      {stopId: 34, expectedOccupancy: 9}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 17) TN-56 Seating Capacity:20 - 15(0)-16(6)-17(9)-10(17)-3(20)-4(23)-5(21)-12(25)-13(20)-20(16)-27(18)-34(10)-35(0)
  { 
    name: 'TN-56', 
    capacity: 20, 
    route: [
      {stopId: 15, expectedOccupancy: 0}, 
      {stopId: 16, expectedOccupancy: 6}, 
      {stopId: 17, expectedOccupancy: 9}, 
      {stopId: 10, expectedOccupancy: 17}, 
      {stopId: 3, expectedOccupancy: 20}, 
      {stopId: 4, expectedOccupancy: 23}, 
      {stopId: 5, expectedOccupancy: 21}, 
      {stopId: 12, expectedOccupancy: 25}, 
      {stopId: 13, expectedOccupancy: 20}, 
      {stopId: 20, expectedOccupancy: 16}, 
      {stopId: 27, expectedOccupancy: 18}, 
      {stopId: 34, expectedOccupancy: 10}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 18) TN-57 Seating Capacity:20 - 1(0)-2(23)-9(19)-16(25)-23(22)-24(16)-25(13)-26(18)-27(20)-28(13)-35(0)
  { 
    name: 'TN-57', 
    capacity: 20, 
    route: [
      {stopId: 1, expectedOccupancy: 0}, 
      {stopId: 2, expectedOccupancy: 23}, 
      {stopId: 9, expectedOccupancy: 19}, 
      {stopId: 16, expectedOccupancy: 25}, 
      {stopId: 23, expectedOccupancy: 22}, 
      {stopId: 24, expectedOccupancy: 16}, 
      {stopId: 25, expectedOccupancy: 13}, 
      {stopId: 26, expectedOccupancy: 18}, 
      {stopId: 27, expectedOccupancy: 20}, 
      {stopId: 28, expectedOccupancy: 13}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 19) TN-58 Seating Capacity:20 - 9(0)-16(11)-17(19)-10(23)-3(16)-4(19)-5(24)-12(18)-19(20)-26(13)-33(17)-34(9)-35(0)
  { 
    name: 'TN-58', 
    capacity: 20, 
    route: [
      {stopId: 9, expectedOccupancy: 0}, 
      {stopId: 16, expectedOccupancy: 11}, 
      {stopId: 17, expectedOccupancy: 19}, 
      {stopId: 10, expectedOccupancy: 23}, 
      {stopId: 3, expectedOccupancy: 16}, 
      {stopId: 4, expectedOccupancy: 19}, 
      {stopId: 5, expectedOccupancy: 24}, 
      {stopId: 12, expectedOccupancy: 18}, 
      {stopId: 19, expectedOccupancy: 20}, 
      {stopId: 26, expectedOccupancy: 13}, 
      {stopId: 33, expectedOccupancy: 17}, 
      {stopId: 34, expectedOccupancy: 9}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 20) TN-59 Seating Capacity:10 - 7(0)-6(23)-5(19)-12(25)-13(22)-20(16)-19(13)-26(15)-33(0)
  { 
    name: 'TN-59', 
    capacity: 10, 
    route: [
      {stopId: 7, expectedOccupancy: 0}, 
      {stopId: 6, expectedOccupancy: 23}, 
      {stopId: 5, expectedOccupancy: 19}, 
      {stopId: 12, expectedOccupancy: 25}, 
      {stopId: 13, expectedOccupancy: 22}, 
      {stopId: 20, expectedOccupancy: 16}, 
      {stopId: 19, expectedOccupancy: 13}, 
      {stopId: 26, expectedOccupancy: 15}, 
      {stopId: 33, expectedOccupancy: 0}
    ] 
  },
  
  // 21) TN-60 Seating Capacity:20 - 29(0)-22(10)-15(12)-8(17)-9(23)-16(28)-23(22)-24(30)-31(37)-32(22)-33(14)-34(8)-35(0)
  { 
    name: 'TN-60', 
    capacity: 20, 
    route: [
      {stopId: 29, expectedOccupancy: 0}, 
      {stopId: 22, expectedOccupancy: 10}, 
      {stopId: 15, expectedOccupancy: 12}, 
      {stopId: 8, expectedOccupancy: 17}, 
      {stopId: 9, expectedOccupancy: 23}, 
      {stopId: 16, expectedOccupancy: 28}, 
      {stopId: 23, expectedOccupancy: 22}, 
      {stopId: 24, expectedOccupancy: 30}, 
      {stopId: 31, expectedOccupancy: 37}, 
      {stopId: 32, expectedOccupancy: 22}, 
      {stopId: 33, expectedOccupancy: 14}, 
      {stopId: 34, expectedOccupancy: 8}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
  
  // 22) TN-61 Seating Capacity:25 - 2(0)-9(8)-8(11)-15(19)-17(26)-18(40)-19(33)-26(37)-33(21)-32(17)-31(13)-30(10)-29(0)
  { 
    name: 'TN-61', 
    capacity: 25, 
    route: [
      {stopId: 2, expectedOccupancy: 0}, 
      {stopId: 9, expectedOccupancy: 8}, 
      {stopId: 8, expectedOccupancy: 11}, 
      {stopId: 15, expectedOccupancy: 19}, 
      {stopId: 17, expectedOccupancy: 26}, 
      {stopId: 18, expectedOccupancy: 40}, 
      {stopId: 19, expectedOccupancy: 33}, 
      {stopId: 26, expectedOccupancy: 37}, 
      {stopId: 33, expectedOccupancy: 21}, 
      {stopId: 32, expectedOccupancy: 17}, 
      {stopId: 31, expectedOccupancy: 13}, 
      {stopId: 30, expectedOccupancy: 10}, 
      {stopId: 29, expectedOccupancy: 0}
    ] 
  },
  
  // 23) TN-62 Seating Capacity:25 - 15(0)-16(8)-23(11)-25(19)-32(26)-33(40)-34(33)-35(37)-28(21)-21(17)-14(13)-7(0)
  { 
    name: 'TN-62', 
    capacity: 25, 
    route: [
      {stopId: 15, expectedOccupancy: 0}, 
      {stopId: 16, expectedOccupancy: 8}, 
      {stopId: 23, expectedOccupancy: 11}, 
      {stopId: 25, expectedOccupancy: 19}, 
      {stopId: 32, expectedOccupancy: 26}, 
      {stopId: 33, expectedOccupancy: 40}, 
      {stopId: 34, expectedOccupancy: 33}, 
      {stopId: 35, expectedOccupancy: 37}, 
      {stopId: 28, expectedOccupancy: 21}, 
      {stopId: 21, expectedOccupancy: 17}, 
      {stopId: 14, expectedOccupancy: 13}, 
      {stopId: 7, expectedOccupancy: 0}
    ] 
  },
  
  // 24) TN-63 Seating Capacity:15 - 35(0)-34(19)-27(21)-26(17)-25(23)-18(18)-11(16)-10(9)-9(13)-8(7)-1(0)
  { 
    name: 'TN-63', 
    capacity: 15, 
    route: [
      {stopId: 35, expectedOccupancy: 0}, 
      {stopId: 34, expectedOccupancy: 19}, 
      {stopId: 27, expectedOccupancy: 21}, 
      {stopId: 26, expectedOccupancy: 17}, 
      {stopId: 25, expectedOccupancy: 23}, 
      {stopId: 18, expectedOccupancy: 18}, 
      {stopId: 11, expectedOccupancy: 16}, 
      {stopId: 10, expectedOccupancy: 9}, 
      {stopId: 9, expectedOccupancy: 13}, 
      {stopId: 8, expectedOccupancy: 7}, 
      {stopId: 1, expectedOccupancy: 0}
    ] 
  },
  
  // 25) TN-64 Seating Capacity:25 - 1(0)-2(10)-9(12)-16(17)-17(23)-18(28)-25(22)-26(30)-19(37)-20(22)-27(14)-34(7)-35(0)
  { 
    name: 'TN-64', 
    capacity: 25, 
    route: [
      {stopId: 1, expectedOccupancy: 0}, 
      {stopId: 2, expectedOccupancy: 10}, 
      {stopId: 9, expectedOccupancy: 12}, 
      {stopId: 16, expectedOccupancy: 17}, 
      {stopId: 17, expectedOccupancy: 23}, 
      {stopId: 18, expectedOccupancy: 28}, 
      {stopId: 25, expectedOccupancy: 22}, 
      {stopId: 26, expectedOccupancy: 30}, 
      {stopId: 19, expectedOccupancy: 37}, 
      {stopId: 20, expectedOccupancy: 22}, 
      {stopId: 27, expectedOccupancy: 14}, 
      {stopId: 34, expectedOccupancy: 7}, 
      {stopId: 35, expectedOccupancy: 0}
    ] 
  },
];