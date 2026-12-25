/**
 * Test data generation.
 *
 * Everything that could reach a person is made safe on purpose. Faker's
 * default emails are on gmail.com, yahoo.com and hotmail.com and its phone
 * numbers can be in use, so a test run could have contacted a stranger.
 */
import { faker } from "@faker-js/faker";

export type DataType = "person" | "address" | "contact" | "lorem" | "json";

/** Dates count back from here, so a seed gives the same dates on any day. */
const REFERENCE_DATE = "2026-01-01T00:00:00.000Z";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

/** 555-0100 to 555-0199 are set aside for fictional use in North America. */
const phone = () =>
  `(${faker.number.int({ min: 201, max: 989 })}) 555-01${faker.string.numeric(2)}`;

/** example.com, example.net and example.org are reserved and belong to nobody. */
const email = (firstName: string, lastName: string) =>
  faker.internet.exampleEmail({ firstName, lastName }).toLowerCase();

const address = () => ({
  street: faker.location.streetAddress(),
  city: faker.location.city(),
  state: faker.location.state(),
  zipCode: faker.location.zipCode(),
  // Street, state and ZIP are US-shaped, so the country has to be too.
  country: "United States",
});

const generators: Record<Exclude<DataType, "lorem">, () => Record<string, unknown>> = {
  person: () => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    return {
      id: faker.string.uuid(),
      firstName,
      lastName,
      email: email(firstName, lastName),
      phone: phone(),
      dateOfBirth: faker.date.birthdate().toISOString().split("T")[0],
      address: address(),
      job: {
        title: faker.person.jobTitle(),
        company: faker.company.name(),
        department: faker.person.jobArea(),
      },
    };
  },
  address: () => ({
    ...address(),
    coordinates: {
      latitude: faker.location.latitude(),
      longitude: faker.location.longitude(),
    },
  }),
  contact: () => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const company = faker.company.name();
    return {
      name: `${firstName} ${lastName}`,
      email: email(firstName, lastName),
      phone: phone(),
      website: `https://${slug(company)}.example.com`,
      company,
    };
  },
  json: () => ({
    id: faker.string.uuid(),
    name: faker.commerce.productName(),
    description: faker.commerce.productDescription(),
    // price() returns a string; a number keeps the schema consistent.
    price: Number(faker.commerce.price()),
    category: faker.commerce.department(),
    inStock: faker.datatype.boolean(),
    createdAt: faker.date.recent().toISOString(),
    attributes: {
      color: faker.color.human(),
      size: faker.helpers.arrayElement(["XS", "S", "M", "L", "XL"]),
      weight: faker.number.float({ min: 0.1, max: 10, fractionDigits: 2 }),
    },
  }),
};

/** A blank seed gives a new random one; anything but a whole number is null. */
export function readSeed(input: string): number | null {
  const s = input.trim();
  if (s === "") return Math.floor(Math.random() * 1e9);
  return /^\d{1,9}$/.test(s) ? Number(s) : null;
}

export function generateFakeData(type: DataType, count: number, seed: number): string {
  faker.seed(seed);
  faker.setDefaultRefDate(REFERENCE_DATE);
  if (type === "lorem") {
    return Array.from({ length: count }, () => faker.lorem.paragraph()).join("\n\n");
  }
  return JSON.stringify(Array.from({ length: count }, generators[type]), null, 2);
}
