import z from "zod";
import { queryAdobeECommerce } from "./query.ts";

/**
 * This file is trying a new method of
 * Fetching all events that is hosted by UCI Dining but not based on the location.
 *
 * include Zot N Go,West Food Court, and other events that are  hosted by UCI Dining but might not
 * be hosted IN the dining hall that are listed in the database.
 */

/** The structure of fetchine are same */

function parseEventDate(dateStr: string | null, time: string | null): Date | null {
  if (!dateStr || !time) return null;

  // convert out of UCI time
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute, second] = time.split(":").map(Number);

  const naive = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const laStr = naive.toLocaleString("en-US", { timeZone: "America/Los_Angeles", hour12: false });
  const laDate = new Date(laStr);

  const offset = naive.getTime() - laDate.getTime();
  return new Date(naive.getTime() + offset);
}

const query = `
    query ProbeEvents($filter: AEM_EventModelFilter) {
        AEM_eventList(filter: $filter) {
            items{
                title
                _path
                location{
                    name
                }
                startDate
                startTime
                endDate
                endTime
            }
        }
    }
`;

const aemEventListSchema = z.object({
  data: z.object({
    AEM_eventList: z.object({
      items: z.array(
        z.object({
          title: z.string().nullable(),
          _path: z.string().nullish(),
          location: z
            .object({
              name: z.string().nullish(),
            })
            .nullish(),
          // subtitle: z.string().min(1),
          // description: z.object({
          //    markdown: z.string(),
          // }),
          startDate: z.iso.date().nullable(),
          endDate: z.iso.date().nullable(),
          startTime: z.iso.time().nullable(),
          endTime: z.iso.time().nullable(),
        }),
      ),
    }),
  }),
});

/**
 * Difference 1: Use /content/dam/cf/ch/uci/en/events/ to fetch events
 */
const filters = {
  _expressions: { _operator: "EQUALS", value: "campus" },
};
const variables = { filter: { campus: filters } };
const responseSchema = aemEventListSchema;

async function fetchAllEvents() {
  const response = await queryAdobeECommerce(query, variables, responseSchema);

  if (!response) {
    throw new Error("Could not fetch dining events");
  }

  const items = response.data.AEM_eventList.items;
  const uciEventsPrefix = "/content/dam/cf/ch/uci/en/events/";

  return items.filter((event) => event._path?.startsWith(uciEventsPrefix) ?? false);
}

/** The database formate input of fetchine is same */

const events = await fetchAllEvents();
const updatedAt = new Date();

const allEvents = events
  .map((event) => {
    const locationName = event.location?.name?.trim() || null;
    const start = parseEventDate(event.startDate, event.startTime);
    const end = parseEventDate(event.endDate ?? event.startDate, event.endTime);

    return {
      title: event.title,
      sourcePath: event._path,
      locationName: locationName === "Dummy" ? null : locationName,
      start,
      end,
      updatedAt,
    };
  })
  .filter((event) => event.locationName !== null || event.start !== null || event.end !== null);

console.table(allEvents);
