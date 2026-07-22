import API from "./api";

/* ------------------------------------
   CREATE ROUTE
------------------------------------ */
export const createRoute = async (
  from: string,
  to: string
) => {
  const res = await API.post("/routes", {
    from_location: from,
    to_location: to,
    distance_km: 10,
  });

  return res.data;
};


/* ------------------------------------
   SORT BUSES (TIME / COST)
------------------------------------ */
export const getSortedBuses = async (
  routeId: number,
  sortBy: "time" | "cost"
) => {
  const res = await API.get(
    `/buses/sort`,
    {
      params: {
        route_id: routeId,
        by: sortBy,
      },
    }
  );

  return res.data;
};


/* ------------------------------------
   ?? AI RANKED BUSES
------------------------------------ */
export const getAiRankedBuses = async (
  routeId: number
) => {
  const res = await API.get(
    `/buses/ai-rank`,
    {
      params: {
        route_id: routeId,
      },
    }
  );

  return res.data;
};