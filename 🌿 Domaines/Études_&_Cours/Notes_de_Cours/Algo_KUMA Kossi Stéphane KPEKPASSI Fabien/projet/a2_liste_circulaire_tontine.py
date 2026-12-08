"""A.2 - Liste circulaire : le tour de tontine.

Chaque mois, un membre « bouffe » la cagnotte, puis on passe au suivant.
Après le dernier membre, on revient au premier : c'est exactement une liste
circulaire (le dernier nœud pointe vers le premier, jamais vers NIL).
"""


class Membre:
    def __init__(self, nom):
        self.nom, self.suivant = nom, None


def construire_tontine(noms):
    premier = Membre(noms[0])
    courant = premier
    for nom in noms[1:]:
        courant.suivant = Membre(nom)
        courant = courant.suivant
    courant.suivant = premier                  # on referme la boucle
    return premier


if __name__ == "__main__":
    MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil"]
    membre = construire_tontine(["Ama", "Kossi", "Akossiwa", "Edem", "Mawuli"])
    cotisation, nb_membres = 20_000, 5
    for mois in MOIS:                          # 7 mois > 5 membres : on reboucle
        print(f"{mois:4} : {membre.nom:8} reçoit {cotisation * nb_membres:,} FCFA".replace(",", " "))
        membre = membre.suivant                # passage au suivant en O(1)
