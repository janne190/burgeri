export interface BurgerStep {
  id: string;
  name: string;
  image: string;
  instruction: string;
  timestamp: number;
}

export const BURGER_NAME = "Big Mac Classic";

export const STEPS: BurgerStep[] = [
  {
    id: "pohja",
    name: "Pohja",
    image: "/assets/pohja.png",
    instruction: "Aseta pohja pöydälle",
    timestamp: 0,
  },
  {
    id: "pihvi",
    name: "Pihvi",
    image: "/assets/pihvi.png",
    instruction: "Laita pihvi pohjan päälle",
    timestamp: 5,
  },
  {
    id: "juusto",
    name: "Juusto",
    image: "/assets/juusto.png",
    instruction: "Laita juustosiivu pihvin päälle",
    timestamp: 13,
  },
  {
    id: "salaatti",
    name: "Salaatti",
    image: "/assets/salaatti.png",
    instruction: "Lisää tuore salaatti",
    timestamp: 17,
  },
  {
    id: "tomaatti",
    name: "Tomaatti",
    image: "/assets/tomaatti.png",
    instruction: "Lisää tomaattiviipale",
    timestamp: 20,
  },
  {
    id: "sipuli",
    name: "Sipuli",
    image: "/assets/sipuli.png",
    instruction: "Lisää sipulirengas",
    timestamp: 22,
  },
  {
    id: "kansi",
    name: "Kansi",
    image: "/assets/kansi.png",
    instruction: "Sulje burgeri kannella",
    timestamp: 29,
  },
];
