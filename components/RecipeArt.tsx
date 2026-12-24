"use client";

import { recipePieces, type Design } from "@/lib/builder";
import type ar from "@/messages/ar.json";
import { PizzaArt } from "./PizzaCanvas";

export function recipeSummary(r: Design, l: typeof ar.builder) {
  return [
    r.size + " " + l.cm,
    l.crusts[r.crust],
    l.sauces[r.sauce],
    l.cheeses[r.cheese],
    ...r.toppings.map(id => l.toppings[id]),
  ].join(" · ");
}

export function RecipeArt({ recipe }: { recipe: Design }) {
  return (
    <div className="recipe-art" aria-hidden="true">
      <PizzaArt {...recipe} pizzaName={recipe.name} placed={recipePieces(recipe)} still />
    </div>
  );
}

export function RecipeDetail({ recipe, labels }: {
  recipe: Design;
  labels: typeof ar.builder;
}) {
  return (
    <div className="recipe-detail">
      <RecipeArt recipe={recipe} />
      <p>{recipeSummary(recipe, labels)}</p>
    </div>
  );
}
