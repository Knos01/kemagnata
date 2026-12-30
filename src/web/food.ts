import { normalize } from "../shared/filters";

/** The first match wins, so precise words come before generic ones. */
const FOODS: [RegExp, string][] = [
  [/pizz/, "🍕"],
  [/ramen|udon|soba|noodle|pho\b|vietnam/, "🍜"],
  [/sushi|giappon|poke/, "🍣"],
  [/hamburg|burger|american/, "🍔"],
  [/taco|messic|burrito/, "🌮"],
  [/kebab|turc|libanes|falafel|grec/, "🥙"],
  [/cines|dim sum|ravioli|corean/, "🥟"],
  [/indian|curry|thai|tailand/, "🍛"],
  [/paella|spagnol|tapas/, "🥘"],
  [/pesc|mare|portogh/, "🐟"],
  [/carne|brac|grigl|steak|argentin/, "🥩"],
  [/gelat/, "🍦"],
  [/dolc|pasticc|dessert/, "🍰"],
  [/caff|coffee|colazion|brunch|bar\b/, "☕"],
  [/panin|sandwich|street/, "🥪"],
  [/frances|bistrot|forno|panett/, "🥐"],
  [/vegan|vegetar|insalat/, "🥗"],
  [/birr|pub\b/, "🍺"],
  [/vin[oi]\b|enotec|aperitiv/, "🍷"],
  [/ital|piemont|roman|trattor|osteri|pasta|tosc|sicil|napol|emilian|liguri|venet|pugl/, "🍝"],
];

const NO_FOOD_KNOWN = "🍽️";
const EATING =
  /ristorant|restaurant|trattor|osteri|tavern|locanda|bracer|rosticc|gastronom|cucina|kitchen|grill|diner|cafe|food/;
const FOOD_QUESTION = /food|cibo|meal|pasto|dish|piatt/;

/** A guess from the name and from what Google asked. The owner confirms it. */
export function looksLikeFood(name: string, questions: string): boolean {
  const text = normalize(name);
  return (
    foodFor(name) !== NO_FOOD_KNOWN || EATING.test(text) || FOOD_QUESTION.test(normalize(questions))
  );
}

export function foodFor(cuisine: string): string {
  const text = normalize(cuisine);
  return FOODS.find(([words]) => words.test(text))?.[1] ?? NO_FOOD_KNOWN;
}
