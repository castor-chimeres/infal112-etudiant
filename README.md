# GuildOps SI • J1

Node 24, npm, PowerShell 7 et Docker. Cloner le dépôt étudiant :

    git clone https://github.com/castor-chimeres/infal112-etudiant.git atelier
    cd atelier
    git fetch origin

Les branches `J1.1`, `J1.2`, `J1.3`, `J1.4` contiennent les états de départ. Créer une branche de travail neuve par exercice à partir de `origin/J1.x`, par exemple :

    git switch -c travail-j1.1 origin/J1.1

Pour J1.1, suivre le README de cette branche. Pour J1.2 à J1.4, actualiser les fichiers de livraison depuis `origin/main` avant toute modification. Exemple pour J1.3 :

    git switch -c travail-j1.3 origin/J1.3
    git restore --source origin/main -- deploy packs render.ps1 README.md
    npm ci
    npm test
    npm start

Pour J1.1 utiliser uniquement le squelette de la branche et son README. Pour J1.2 partir de `origin/J1.2` et ajouter -Memory au rendu. Pour J1.4 démarrer deux clones indépendants sur `origin/J1.4` avec les mêmes outils et une base vierge par série. Sans PGHOST le processus utilise la mémoire. Catalogue accepte la quête 42 et refuse les autres. Le contrat QuestCompleted dans src/catalogue.ts transporte adventurerId, questId et validationId. Seul src/rewards.ts écrit les crédits. Ne pas lire les tables des autres modules. Le compteur credits concerne le joueur entier.

    $url='http://localhost:3000/api'
    Invoke-RestMethod "$url/quests/42/validations" -Method Post -ContentType application/json -Body '{"adventurerId":"A7","validationId":"V1"}'
    Invoke-RestMethod "$url/adventurers/A7/balance"

## Livraison locale sur le socle qualifié

Le formateur fournit une instance dédiée avec registry, gateway et postgres activés, une copie de travail GitOps autorisée et un offset. Adapter les variables suivantes. Le relais du registre est sur la boucle locale du démon Docker. Le port du nœud reste 5000.

    $id='demo'
    $offset=0
    $socle='C:\lab\copie-dediee'
    $lab=Join-Path $socle lab.ps1
    pwsh $lab registry -Instance $id -PortOffset $offset
    $rev=git rev-parse HEAD
    $image="127.0.0.1:$(5050+$offset)/guildops-si:$rev"
    docker build --label "org.opencontainers.image.revision=$rev" -t $image .
    docker push $image

Consigner le commit propre et le digest annoncé par le push. Le rendu substitue ce digest aux exemples de deploy et remplace demo par le nom de votre instance. Ne jamais copier le dossier entier du dépôt vers GitOps.

    $digest=Read-Host 'Digest sha256 publié'
    pwsh ./render.ps1 -Instance $id -Digest $digest -OutputDirectory ./rendu
    foreach($side in 'a','b'){
      $dest=Join-Path $socle "examples/guildops-$side"
      if(Test-Path $dest){throw 'Pack déjà présent, vérifier la propriété avant mise à jour'}
      Copy-Item "./rendu/guildops-$side" $dest -Recurse
      pwsh $lab example enable "guildops-$side" -Instance $id
    }
    pwsh $lab sync -Publish -IncludeWorkingTree -Instance $id -PortOffset $offset

Exécuter ces commandes uniquement sur la copie jetable attribuée ou remettre les deux packs au formateur. La publication interne inclut les changements du périmètre GitOps de cette copie. Enregistrer chaque modification des déclarations et répéter la synchronisation. Pour J1.2 modifier MARKER puis rétablir sa valeur initiale. Vérifier la révision, Synced, Healthy et le digest réellement servi.

    $kc=Join-Path $socle ".work/instances/$id/kubeconfig"
    kubectl --kubeconfig $kc --context $id -n argocd get applications
    kubectl --kubeconfig $kc --context $id -n j1-config-a get pods -o jsonpath='{.items[*].status.containerStatuses[*].imageID}'
    kubectl --kubeconfig $kc --context $id -n j1-config-a get httproute guildops -o yaml
    pwsh $lab gateway -Instance $id -PortOffset $offset

Depuis Windows, conserver le port-forward actif et utiliser le bon en-tête Host.

    $url="http://127.0.0.1:$(8088+$offset)/api"
    $a=@{Host="guildops-a.$id.localtest.me"}
    $b=@{Host="guildops-b.$id.localtest.me"}
    Invoke-RestMethod "$url/adventurers/A7/balance" -Headers $a -NoProxy
    Invoke-RestMethod "$url/quests/42/validations" -Method Post -ContentType application/json -Body '{"adventurerId":"A7","validationId":"V1"}' -Headers $a -NoProxy
    Invoke-RestMethod "$url/adventurers/A7/balance" -Headers $b -NoProxy

J1.3 Vérifier Accepted et ResolvedRefs. Relever le marqueur, le solde et le compteur de A avant puis après remplacement autorisé du pod sans rejouer la validation. Comparer à B puis relire A. Les cinq clés PG proviennent de pcl-postgres-a ou pcl-postgres-b via secretKeyRef. Pour le test négatif sur cette seule instance remplacer le bloc valueFrom de PGPORT par `value: "bad"`, synchroniser, observer les journaux puis rétablir la référence. Aucun secret à recopier.
