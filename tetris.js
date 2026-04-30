import { o, l, s, z, L, J, T } from "./formes.js";

/********************************************************************************************************************************/
/*                                                            VARIABLES                                                         */
/********************************************************************************************************************************/
const grille = document.getElementById('grille')
const bloc   = `class="cel  text-center border border-black" style="width: 50px; height: 40px;"`

const formes   = [ o, l, s, z, L, J, T ]
const couleurs = [
    "#ce1e1efa", "#5e2020fa","#1df109fa", "#3f8815fa", "#0782c9fa","#0c3058fa",
    "#f013c0fa", "#740f4dfa", "#14ccecfa", "#e7ff13fa","#eba000d3", "#9900ff3d"
]

let interval
let formeActuelle
let couleurActuelle
let monTimer
let temps = 0


/********************************************************************************************************************************/
/*                                                            GRILLE                                                            */
/********************************************************************************************************************************/
function initGrille()
{
    for (let i = 0; i < 20; i++) 
    {
        for (let j = 0; j < 10; j++) 
        {
            grille.innerHTML += `<div data-occupe="false" data-ligne="${i}" data-col="${j}" ${bloc}>  </div>`  
            document.querySelector(`[data-ligne="${i}"][data-col="${j}"]`).style.background = "#FFFFFF"
        }
    }
}

/********************************************************************************************************************************/
/*                                                            FORMES                                                            */
/********************************************************************************************************************************/
function tournerForme()
{
    let pivot = formeActuelle[1];

    let peutTourner     = true
    let futurCoordonnee = []

    for (let i = 0; i < formeActuelle.length; i++) 
    {
        let nouvelleLigne = pivot.ligne + ( formeActuelle[i].col   - pivot.col);
        let nouvelleCol   = pivot.col   - ( formeActuelle[i].ligne - pivot.ligne);

        if (nouvelleCol < 0 || nouvelleCol > 9 || nouvelleLigne < 0 || nouvelleLigne > 19) 
        {
            peutTourner = false
            break
        }

        let caseCible = document.querySelector(`[data-ligne="${nouvelleLigne}"][data-col="${nouvelleCol}"]`)
        if (caseCible.dataset.occupe === "true") 
        {
            peutTourner = false
            break
        }
        
        futurCoordonnee[i] = { 
            ligne: nouvelleLigne, 
            col: nouvelleCol 
        }
    }

    if (peutTourner) 
    {
        effacerForme(); 

        for (let i = 0; i < formeActuelle.length; i++) 
        {
            formeActuelle[i].ligne = futurCoordonnee[i].ligne;
            formeActuelle[i].col   = futurCoordonnee[i].col;
        }

        dessinerForme();
    }
}

function effacerForme()
{
    for (let i = 0; i < formeActuelle.length; i++) 
    {
        let caseCible = document.querySelector(`[data-ligne="${formeActuelle[i].ligne}"][data-col="${formeActuelle[i].col}"]`)
        caseCible.style.background = "#FFFFFF"
    }
}

function dessinerForme( ligne )
{
    for (let i = 0; i < formeActuelle.length; i++) 
    {
        let caseCible = document.querySelector(`[data-ligne="${formeActuelle[i].ligne}"][data-col="${formeActuelle[i].col}"]`)
        caseCible.style.background = couleurActuelle
    }
}

function prochaineForme()
{
    let indexAleatoire = Math.floor(Math.random() * formes.length)
    let formeOriginale = formes[indexAleatoire]
    
    let copieForme = [];
    for (let i = 0; i < formeOriginale.length; i++) 
    {
        let nouvelleForme = { 
            ligne: formeOriginale[i].ligne, 
            col  : formeOriginale[i].col 
        }

        copieForme.push(nouvelleForme)
    }
    return copieForme
}

function prochaineCouleur()
{
    return couleurs[ Math.floor( Math.random() * couleurs.length) ] 
}

/********************************************************************************************************************************/
/*                                                    GESTION DES LIGNES VALIDES                                                */
/********************************************************************************************************************************/
function verifierLigne()
{
    for (let i = 0; i < 20; i++) 
    {
        let ligneValide = true
        for (let ligne = 0; ligne < 10; ligne++) 
        {
            let forme = document.querySelector(`[data-ligne="${i}"][data-col="${ligne}"]`)
            if ( forme.dataset.occupe === "false" ) ligneValide = false
        }

        if ( ligneValide )
        {
            // On supprime la ligne
            for (let col = 0; col < 10; col++) 
            {
                let forme = document.querySelector(`[data-ligne="${i}"][data-col="${col}"]`)
                forme.style  .background = "#FFFFFF"
                forme.dataset.occupe     = "false"
            }

            redescendreLigneAuDessus( i )
        }
    }
}

function redescendreLigneAuDessus( ligne )
{
    for (let i = ligne-1; i > 0; i--) 
    {
        // On redescend toutes les lignes au dessus qui sont occupé
        for (let col = 0; col < 10; col++) 
        {
            let forme = document.querySelector(`[data-ligne="${i}"][data-col="${col}"]`)

            if ( forme.dataset.occupe === "true" )
            {
                let formeEnBas = document.querySelector(`[data-ligne="${i + 1}"][data-col="${col}"]`)
                formeEnBas.style.background = forme.style.background
                formeEnBas.dataset.occupe   = "true"

                forme.dataset.occupe   = "false"
                forme.style.background = "#FFFFFF"
            }
        }
    }
}

/********************************************************************************************************************************/
/*                                                       LANCEMENT DU JEU                                                       */
/********************************************************************************************************************************/
function lancerJeu()
{
    formeActuelle   = prochaineForme()
    couleurActuelle = prochaineCouleur()
    dessinerForme()
    
    interval = setInterval(() => {
        descendreForme();
    }, 300);
    
}

function occuperZone()
{
    for (let i = 0; i < formeActuelle.length; i++) 
    {
        let forme = document.querySelector(`[data-ligne="${formeActuelle[i].ligne}"][data-col="${formeActuelle[i].col}"]`)
        forme.dataset.occupe = "true"
    }
}


function descendreForme() 
{
    // Bas de la zone de tetris
    let bas = 0
    for (let i = 0; i < formeActuelle.length; i++) 
        if (formeActuelle[i].ligne > bas) 
            bas = formeActuelle[i].ligne

    const allerPlusBas = verifBas()

    // défaite
    if ( document.querySelector(`[data-ligne="0"][data-col="4"]`).dataset.occupe === "true"   &&
         document.querySelector(`[data-ligne="0"][data-col="5"]`).dataset.occupe === "true"  )
    {
        defaite()
        return;
    }

    // Jeu
    if (bas >= 19 || !allerPlusBas) 
    {
        clearInterval(interval) 
        occuperZone  ()
        verifierLigne()
        lancerJeu    ()
    }
    else
    {
        effacerForme();
        for (let i = 0; i < formeActuelle.length; i++) 
            formeActuelle[i].ligne += 1;
        dessinerForme();
    }
}

function verifBas()
{
    let forme

    // Zone occupe
    for (let i = 0; i < formeActuelle.length; i++) 
    {
        if (formeActuelle[i].ligne + 1 > 19) 
            return false; 

        let caseEnDessous = document.querySelector(`[data-ligne="${formeActuelle[i].ligne + 1}"][data-col="${formeActuelle[i].col}"]`);
        
        if (caseEnDessous.dataset.occupe === "true") 
            return false; 
    }

    return true;
}

/********************************************************************************************************************************/
/*                                                            FIN DU JEU                                                        */
/********************************************************************************************************************************/
function defaite()
{
    clearInterval(interval);
    let seconde = timer( false )
    
    const msgDefaite = `<h2 class="text-center border bg-danger p-4 "> DEFAITE    vous avez tenu : ${ seconde } secondes </h2>`
    const endroitDefaite = document.getElementById('defaite')

    

    endroitDefaite.innerHTML = msgDefaite
}

function victoire()
{
    //
}

/********************************************************************************************************************************/
/*                                                            CLAVIER                                                           */
/********************************************************************************************************************************/
function toucheClavier() 
{
    document.addEventListener('keydown', (event) => {

        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) 
        {
            event.preventDefault();
        }

        switch(event.key) 
        {
            case 'ArrowLeft': 
                bougerGauche()
                break;
            case 'ArrowRight': 
                bougerDroite()
                break;
            case 'ArrowDown':
                descendreForme()
                break
            case 'ArrowUp': 
                tournerForme()
                break;
        }
    });
}

/********************************************************************************************************************************/
/*                                                            DEPLACEMENT                                                       */
/********************************************************************************************************************************/
function bougerGauche()
{
    let allerAGauche = true
    for (let i = 0; i < formeActuelle.length; i++) 
    {
        let formeAGauche = document.querySelector(`[data-ligne="${formeActuelle[i].ligne}"][data-col="${formeActuelle[i].col - 1}"]`)

        // On vérifie qu'on fonce pas dans le mur
        if ( formeActuelle[i].col - 1 < 0 ||
             formeAGauche.dataset.occupe === "true" )
        {
            allerAGauche = false  
            break
        }
    }

    if ( allerAGauche )
    {
        effacerForme()
        for (let i = 0; i < formeActuelle.length; i++) 
            formeActuelle[i].col--
        dessinerForme()
    }
}

function bougerDroite()
{
    let allerADroite = true
    for (let i = 0; i < formeActuelle.length; i++) 
    {
        let formeADroite = document.querySelector(`[data-ligne="${formeActuelle[i].ligne}"][data-col="${formeActuelle[i].col + 1}"]`)
        
        // On vérifie qu'on fonce pas dans le mur
        if ( formeActuelle[i].col + 1 > 9 || 
             formeADroite.dataset.occupe === "true" )
        {
            allerADroite = false  
            break
        }
    }

    if ( allerADroite )
    {
        effacerForme()
        for (let i = 0; i < formeActuelle.length; i++) 
            formeActuelle[i].col++
        dessinerForme()
    }
}

/********************************************************************************************************************************/
/*                                                            TIMER                                                              */
/********************************************************************************************************************************/
function timer( lancee ) 
{
    if ( lancee )
    {
        const timerElement = document.getElementById('timer')

        clearInterval(monTimer)
        temps = 0
        
        timerElement.innerText = "Timer : " + temps + "s"

        monTimer = setInterval(() => {
            temps++; 
            timerElement.innerText = "Timer : " + temps + "s"

        }, 1000);
    }
    else
    {
        clearInterval(monTimer)
    }
    return temps
}


/********************************************************************************************************************************/
/*                                                     RECOMMENCER                                                              */
/********************************************************************************************************************************/
document.getElementById('recommencer').addEventListener('click', () => {
    window.location.reload();
})


/********************************************************************************************************************************/
/*                                                            MAIN                                                              */
/********************************************************************************************************************************/
function main()
{
    initGrille   ()
    toucheClavier()
    timer        ( true )
    lancerJeu    ()
}

main()