"""A.11 - Table de hachage en pratique : annuaire, doublons, rehashing.

1) dict Python : retrouver le titulaire d'un numéro en O(1) en moyenne.
2) set : repérer les numéros en double dans une liste d'inscrits en un passage.
3) Rehashing : on compte les agrandissements d'une table qui double sa taille
   dès que le facteur de charge dépasse 0,75.
"""

annuaire = {"90112233": "Kodjo A.", "99445566": "Afi M.", "70778899": "Yawa K."}
print("1) Titulaire du 99445566 :", annuaire.get("99445566", "inconnu"))

inscrits = ["90112233", "91002244", "99445566", "90112233", "70778899", "91002244"]
vus, doublons = set(), set()
for numero in inscrits:                         # un seul passage : O(n)
    (doublons if numero in vus else vus).add(numero)
print("2) Numéros inscrits deux fois :", sorted(doublons))

m, n, agrandissements, recopies = 8, 0, 0, 0
for _ in range(100_000):
    n += 1
    if n / m > 0.75:
        m *= 2
        agrandissements += 1
        recopies += n                           # chaque élément est réinséré
print(f"3) 100 000 insertions -> {agrandissements} agrandissements, "
      f"{recopies} réinsertions au total, soit {recopies / n:.2f} par insertion (O(1) amorti)")
