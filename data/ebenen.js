/* Erzeugt am 16.12.2026 aus der Recherche zur Ebenen-Ansicht der Landkarte. Inhalte geprüft an den genannten Quellen (Stand Dezember 2026). */
/* Ebenen der Landkarte: Baustein → Teile (mit Verbindungen) → AFO-Gruppen. Schlüssel wie in js/ti3d.js. */
TI.ebene({
 "node": "vers",
 "title": "Versicherten-App",
 "summary": "Versicherten-Apps sind die Frontends der Versicherten (FdV) auf Smartphone oder Rechner: die ePA-App für die elektronische Patientenakte und die E-Rezept-App. Die ePA-App stellt die Krankenkasse bereit, sie meldet die Versicherte über die GesundheitsID beim sektoralen IdP ihrer Kasse an und spricht das Aktensystem über einen verschlüsselten Kanal in dessen VAU an. Die E-Rezept-App meldet sich am IDP-Dienst der TI an, mit eGK und PIN oder mit der GesundheitsID, und nutzt ebenfalls einen sicheren Kanal zur VAU des E-Rezept-Fachdienstes. Die Sicherheit beider Apps prüft ein Produktgutachten nach einer Prüfvorschrift des BSI, bei der ePA-App alternativ eine CC-Evaluierung.",
 "src": [
  "eb-spec-epa-fdv-3-0-0",
  "eb-spec-erp-fdv-2-6-0",
  "eb-sgb-v-342",
  "zul-fdv",
  "eb-prodt-epa-fdv-1-0-0",
  "eb-prodt-erp-fdv-1-0-0"
 ],
 "ext": [
  {
   "id": "kk",
   "n": "Krankenkasse, stellt die ePA-App bereit",
   "side": "left",
   "node": "kk"
  },
  {
   "id": "egk",
   "n": "eGK als Anmeldemittel",
   "side": "left",
   "node": "egk"
  },
  {
   "id": "idp",
   "n": "Sektoraler IdP (GesundheitsID)",
   "side": "right",
   "node": "idp"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst (E-Rezept)",
   "side": "right",
   "node": "idpd"
  },
  {
   "id": "aks",
   "n": "ePA-Aktensystem",
   "side": "right",
   "node": "aks"
  },
  {
   "id": "erp",
   "n": "E-Rezept-Fachdienst",
   "side": "right",
   "node": "erp"
  }
 ],
 "parts": [
  {
   "id": "epa-app",
   "n": "ePA-App",
   "sub": "Frontend für die Patientenakte",
   "d": "Die ePA-App ist das Frontend der Versicherten für die elektronische Patientenakte, auf Smartphone oder Desktop. Sie kennt den IdP der eigenen Kasse und startet die Anmeldung, sobald für einen Zugriff keine gültige Sitzung besteht. Ein neues Gerät registriert sie beim Aktensystem, und die Versicherte bestätigt es mit einem Code, den sie per E-Mail erhält.",
   "src": [
    "eb-spec-epa-fdv-3-0-0",
    "eb-prodt-epa-fdv-1-0-0"
   ],
   "links": [
    "login",
    "kanal",
    "ext:kk"
   ],
   "mod": "epa",
   "groups": [
    {
     "g": "Anmeldung und Geräte",
     "a": [
      "A_15294-02",
      "A_24829",
      "A_27449",
      "A_25293",
      "A_25237"
     ]
    }
   ]
  },
  {
   "id": "erp-app",
   "n": "E-Rezept-App",
   "sub": "Frontend für E-Rezepte",
   "d": "Die E-Rezept-App ist das E-Rezept-Frontend der Versicherten. Sie ruft E-Rezepte beim E-Rezept-Fachdienst ab und kann ein Rezept als 2D-Code anzeigen. Für den Zugriff braucht sie ein gültiges ACCESS_TOKEN, eine Zugangsberechtigung, die sie nach der Anmeldung am IDP-Dienst erhält.",
   "src": [
    "eb-spec-erp-fdv-2-6-0",
    "eb-prodt-erp-fdv-1-0-0",
    "eb-spec-idp-frontend-2-0-0"
   ],
   "links": [
    "login",
    "kanal",
    "egk-login"
   ],
   "mod": "erezept",
   "groups": [
    {
     "g": "Zugriff und Anmeldung",
     "a": [
      "A_20167-02",
      "A_20117-01",
      "A_20008",
      "A_20181-01"
     ]
    }
   ]
  },
  {
   "id": "login",
   "n": "Anmeldung mit GesundheitsID",
   "sub": "App2App über das Authenticator-Modul",
   "d": "Die App startet die Anmeldung beim Authorization Server des Fachdienstes und ruft dann über einen geprüften App-Link das Authenticator-Modul des IdP auf. Von dort erhält sie direkt von App zu App (App2App) nur den Autorisierungscode und gibt ihn an den Authorization Server weiter. Das ID-Token holt sich der Authorization Server selbst beim IdP, es läuft nicht über die App.",
   "src": [
    "eb-spec-idp-frontend-2-0-0",
    "eb-spec-epa-fdv-3-0-0"
   ],
   "links": [
    "ext:idp",
    "ext:idpd"
   ],
   "mod": "gesundheitsid",
   "groups": [
    {
     "g": "ePA-App",
     "a": [
      "A_24830",
      "A_24831",
      "A_23086"
     ]
    },
    {
     "g": "E-Rezept-App mit GesundheitsID",
     "a": [
      "A_23082",
      "A_22299-01",
      "A_22301-02",
      "A_22302-01",
      "A_22313-01"
     ]
    }
   ]
  },
  {
   "id": "egk-login",
   "n": "Anmeldung mit eGK am IDP-Dienst",
   "sub": "Authenticator-Modul der E-Rezept-App",
   "d": "Ohne GesundheitsID meldet sich die E-Rezept-App mit der eGK und deren PIN am IDP-Dienst an, dem zentralen Identity Provider der TI. Das übernimmt ein Authenticator-Modul, das in der App eingebaut ist oder aus einer anderen zugelassenen App kommt. Es liest das Discovery Document des IDP-Dienstes und prüft dessen CHALLENGE_TOKEN. Es zeigt an, welche Daten weitergegeben werden, und lässt die Challenge nach Eingabe der PIN von der eGK signieren. Die Antwort schickt es verschlüsselt zurück. Mit dem Code, den es dafür erhält, holt die App das ACCESS_TOKEN für den E-Rezept-Fachdienst. Ein SSO_TOKEN erlaubt spätere Anmeldungen ohne Karte.",
   "src": [
    "eb-spec-idp-frontend-2-0-0",
    "eb-spec-erp-fdv-2-6-0"
   ],
   "links": [
    "erp-app",
    "ext:idpd",
    "ext:egk"
   ],
   "mod": "erezept",
   "groups": [
    {
     "g": "Authenticator-Modul",
     "a": [
      "A_20613",
      "A_20614",
      "A_20917",
      "A_20601-02",
      "A_20600",
      "A_19908-01",
      "A_20525",
      "A_20700-07",
      "A_20526-01",
      "A_20284-01",
      "A_21322",
      "A_20527"
     ]
    },
    {
     "g": "Code einlösen und Token annehmen",
     "a": [
      "A_20309",
      "A_20740",
      "A_21323",
      "A_21324",
      "A_20529-01",
      "A_19938-01",
      "A_20283-01",
      "A_20602"
     ]
    }
   ]
  },
  {
   "id": "kanal",
   "n": "Sicherer Kanal zur VAU",
   "sub": "Verschlüsselung bis in die VAU",
   "d": "Beide Apps verschlüsseln ihre Anfragen innerhalb der TLS-Verbindung ein zweites Mal, und zwar bis in die vertrauenswürdige Ausführungsumgebung (VAU) des Fachdienstes. Die ePA-App nutzt dafür das VAU-Protokoll aus gemSpec_Krypt, die E-Rezept-App den sicheren Kanal zur VAU des E-Rezept-Fachdienstes. Beendet die E-Rezept-App eine Sitzung, löscht sie die VAU-Schlüssel und das ACCESS_TOKEN.",
   "src": [
    "eb-spec-epa-fdv-3-0-0",
    "eb-prodt-epa-fdv-1-0-0",
    "eb-spec-erp-fdv-2-6-0"
   ],
   "links": [
    "epa-app",
    "erp-app",
    "ext:aks",
    "ext:erp"
   ],
   "groups": [
    {
     "g": "ePA-App",
     "a": [
      "A_24557",
      "A_15304-02"
     ]
    },
    {
     "g": "E-Rezept-App",
     "a": [
      "A_19740-01",
      "A_19482-01"
     ]
    }
   ]
  },
  {
   "id": "geraet",
   "n": "Schutz auf dem Gerät",
   "sub": "Zugriffsschutz und lokale Daten",
   "d": "Die Apps laufen auf privaten Geräten. Darum verlangen sie beim Start eine Authentifizierung, etwa über die Anmeldung am Gerät oder Biometrie, speichern Schlüssel und Sitzungsdaten nicht dauerhaft und führen nur begutachteten Code aus. Den Schutz prüft ein Produktgutachten, für das eine Prüfvorschrift des BSI gilt.",
   "src": [
    "eb-spec-epa-fdv-3-0-0",
    "eb-spec-erp-fdv-2-6-0",
    "zul-fdv"
   ],
   "links": [
    "epa-app",
    "erp-app"
   ],
   "groups": [
    {
     "g": "ePA-App",
     "a": [
      "A_20746",
      "A_15252-02",
      "A_15254-01",
      "A_21356",
      "A_21343-01"
     ]
    },
    {
     "g": "E-Rezept-App",
     "a": [
      "A_24857",
      "A_25416",
      "A_19178"
     ]
    }
   ]
  }
 ],
 "open": [
  "BSI TR-03161: In gemSpec_ePA_FdV 3.0.0, gemSpec_eRp_FdV 2.6.0 (gelesene Teile) und gemZul_Prod_ePA_FdV 1.6.0 nicht genannt. Belegt ist nur, dass der Produktgutachter die Prüfvorschrift des BSI für ePA-FdV und E-Rezept-FdV [BSI PVePAeRp] einhalten muss und dass für den E-Rezept-Anteil eine BSI-Bestätigung nach § 360 Abs. 10 SGB V beizubringen ist. Nicht geprüft ist, ob diese Prüfvorschrift auf TR-03161 aufbaut. Deshalb ist TR-03161 nicht genannt.",
  "Die Texte von A_24830, A_24831, A_25293, A_25237 und A_20181-01 lagen hinter der Abrufgrenze. Sie sind nur mit Titel und Prüfverfahren aus den Steckbriefen aufgenommen.",
  "A_19482-01 steht in gemSpec_eRp_FdV 2.6.0. Im Steckbrief wurde die Zeile nicht gesucht, deshalb fehlt das Prüfverfahren.",
  "Wer die E-Rezept-App anbietet, regelt gemSpec_eRp_FdV nicht. Die Versionshistorie erwähnt die Umsetzung der E-Rezept-Funktion in Kassen-Apps.",
  "gemSpec_eRp_FdV 2.6.0 nennt einen E-Rezept-Authorization-Server und einen optionalen Gastzugang mit eGK und PIN am sektoralen IdP ohne GesundheitsID (A_28408, Parameter x-authorize-egk). Diese Änderung ist nicht weiter geprüft."
 ]
});
TI.ebene({
 "node": "egk",
 "title": "eGK",
 "summary": "Die elektronische Gesundheitskarte (eGK) ist eine Chipkarte mit eigenem Kartenbetriebssystem (COS, Card Operating System). Im Ordner DF.HCA liegen die Versichertenstammdaten, im Ordner DF.ESIGN Schlüssel und X.509-Zertifikate der versicherten Person. Ein CV-Zertifikat (Card Verifiable Certificate, ein Zertifikat, das Chipkarten selbst prüfen können) erlaubt die Prüfung der Karte durch andere Karten und Dienste, über die Kontakte ohne PIN. Neben den Kontakten hat die Karte eine kontaktlose Schnittstelle (NFC), an der sie für die meisten Zugriffe vorher das Protokoll PACE verlangt, das zuerst einen geschützten Kanal aufbaut.",
 "src": [
  "eb-spec-egk-objsys-g2-1-4-7-1",
  "eb-spec-egk-fach-vsdm-1-2-1"
 ],
 "ext": [
  {
   "id": "vers",
   "n": "Versicherten-App (NFC)",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "praxis",
   "n": "Praxis (Kartenterminal)",
   "side": "right",
   "node": "praxis"
  },
  {
   "id": "apo",
   "n": "Apotheke",
   "side": "right",
   "node": "apo"
  }
 ],
 "parts": [
  {
   "id": "chip",
   "n": "Chip und Betriebssystem",
   "sub": "COS, Objektsystem, Kontakt und NFC",
   "d": "Auf dem Chip läuft ein Kartenbetriebssystem (COS) nach Vorgabe der gematik. Darauf liegt das Objektsystem aus Ordnern (DF), Dateien (EF), Schlüsseln und PINs. Die Karte hat eine kontaktlose Schnittstelle, und der Kartenherausgeber kann sie später online verwalten.",
   "src": [
    "eb-spec-egk-objsys-g2-1-4-7-1",
    "eb-prodt-egk-objsys-g2-1-4-7-0-0"
   ],
   "links": [
    "vsd",
    "keys",
    "pin",
    "apps",
    "ext:praxis",
    "ext:apo",
    "ext:vers"
   ],
   "groups": [
    {
     "g": "Schnittstellen",
     "a": [
      "Card-G2-A_2975",
      "Card-G2-A_3200",
      "Card-G2-A_2862"
     ]
    },
    {
     "g": "Online-Verwaltung der Karte",
     "a": [
      "Card-G2-A_2973"
     ]
    }
   ]
  },
  {
   "id": "vsd",
   "n": "Versichertendaten",
   "sub": "DF.HCA mit EF.PD, EF.VD, EF.GVD",
   "d": "Im Ordner DF.HCA liegen die persönlichen Daten (EF.PD), die Versicherungsdaten (EF.VD), die geschützten Versichertendaten (EF.GVD), ein Statusfeld und der Prüfungsnachweis der letzten Onlineprüfung. Die Daten sind gepackt, aber nicht verschlüsselt, nur EF.GVD ist erst nach einer Card-to-Card-Authentisierung (gegenseitige Prüfung zweier Karten) mit Heilberufsausweis oder Institutionskarte lesbar. Mit VSDM 2.0 werden die Daten nicht mehr auf der Karte aktualisiert und nur noch gelesen, wenn der Fachdienst nicht erreichbar ist.",
   "src": [
    "eb-spec-egk-fach-vsdm-1-2-1",
    "eb-prodt-egk-objsys-g2-1-4-7-0-0",
    "eb-spec-vsdm-2-1-5-0"
   ],
   "links": [
    "ext:praxis"
   ],
   "mod": "vsdm",
   "groups": [
    {
     "g": "Speicherbereiche",
     "a": [
      "VSDM-A_2965",
      "VSDM-A_2966",
      "VSDM-A_2968",
      "VSDM-A_2970"
     ]
    },
    {
     "g": "Zugriffsschutz",
     "a": [
      "VSDM-A_2971",
      "VSDM-A_2972"
     ]
    },
    {
     "g": "Aktualisierung",
     "a": [
      "VSDM-A_2994",
      "A_28038"
     ]
    }
   ]
  },
  {
   "id": "keys",
   "n": "Schlüssel und Zertifikate",
   "sub": "DF.ESIGN und CV-Zertifikat",
   "d": "Im Ordner DF.ESIGN liegen private Schlüssel und X.509-Zertifikate der versicherten Person für Authentisierung (C.CH.AUT) und Verschlüsselung (C.CH.ENC), jeweils für RSA und für elliptische Kurven (ECC). Auf oberster Ebene (MF) liegt ein CV-Zertifikat mit eigenem Schlüssel. Damit weist sich die Karte gegenüber anderen Karten und Diensten aus, der PoPP-Dienst prüft so zum Beispiel ihre Echtheit.",
   "src": [
    "eb-spec-egk-objsys-g2-1-4-7-1",
    "eb-prodt-egk-objsys-g2-1-4-7-0-0",
    "spec-popp"
   ],
   "links": [
    "pin"
   ],
   "groups": [
    {
     "g": "CV-Zertifikat für die Kartenprüfung",
     "a": [
      "Card-G2-A_2364-01",
      "Card-G2-A_2377-01",
      "AF_10393"
     ]
    },
    {
     "g": "Schlüssel der versicherten Person",
     "a": [
      "Card-G2-A_3611-01",
      "Card-G2-A_3603",
      "Card-G2-A_3615-01"
     ]
    }
   ]
  },
  {
   "id": "pin",
   "n": "PIN und PUK",
   "sub": "PIN.CH, MRPIN.home, PUK",
   "d": "Die persönliche PIN (PIN.CH) schützt Schlüssel und Daten, die nur mit Zustimmung der versicherten Person genutzt werden dürfen. Nach drei falschen Eingaben ist sie gesperrt und lässt sich mit der PUK wieder entsperren. Karte und PIN-Brief werden getrennt zugestellt.",
   "src": [
    "eb-spec-egk-objsys-g2-1-4-7-1",
    "eb-spec-pinpuk-ti-1-3-1"
   ],
   "links": [
    "apps"
   ],
   "groups": [
    {
     "g": "PIN auf der Karte",
     "a": [
      "Card-G2-A_2372-01",
      "Card-G2-A_3210",
      "Card-G2-A_2375-01"
     ]
    },
    {
     "g": "PIN-Brief und Ausgabe",
     "a": [
      "GS-A_2228",
      "GS-A_2227"
     ]
    }
   ]
  },
  {
   "id": "apps",
   "n": "Weitere Anwendungen",
   "sub": "Notfalldaten, Erklärungen, AMTS, QES",
   "d": "Unter DF.HCA gibt es eigene Ordner für Notfalldaten (DF.NFD), persönliche Erklärungen (DF.DPE) und Daten zur Arzneimitteltherapiesicherheit (DF.AMTS), dazu beschreibt die Spezifikation eine Signaturanwendung DF.QES. Freigeschaltet werden die Anwendungen über PIN-Objekte, die auf die PIN der versicherten Person verweisen. Für Notfalldaten und persönliche Erklärungen ist diese PIN-Abfrage ab Werk ausgeschaltet.",
   "src": [
    "eb-spec-egk-objsys-g2-1-4-7-1",
    "eb-prodt-egk-objsys-g2-1-4-7-0-0"
   ],
   "links": [],
   "mod": "weitere",
   "groups": [
    {
     "g": "Ordner der Anwendungen",
     "a": [
      "Card-G2-A_2405-01",
      "Card-G2-A_2410-01",
      "Card-G2-A_3240-01",
      "Card-G2-A_2459"
     ]
    },
    {
     "g": "Freischaltung mit der PIN",
     "a": [
      "Card-G2-A_2408-01",
      "Card-G2-A_2413-01",
      "Card-G2-A_3247-01"
     ]
    }
   ]
  }
 ],
 "open": [
  "Die Nummern zu DF.HCA, DF.ESIGN, SK.CAN, DF.NFD, DF.DPE, DF.AMTS und DF.QES stammen aus dem Produkttypsteckbrief (Stand 2022, bezogen auf Spezifikation 4.6.0). Die Spezifikation 4.7.1 war nur bis Kapitel 5.3 lesbar, weil Seite und PDF nach 120.000 Zeichen abgeschnitten werden. Ein späteres Suffix in 4.7.1 ist nicht ausgeschlossen.",
  "Texte von Card-G2-A_2862 (SK.CAN), der DF.ESIGN-Schlüssel und der Ordner DF.NFD, DF.DPE, DF.AMTS und DF.QES nicht gelesen, daher ohne Erklärung.",
  "Nicht in einer Quelle geprüft: dass die CAN auf die Karte aufgedruckt ist. Deshalb steht es nicht im Text.",
  "Nicht geprüft: ob Notfalldaten, persönliche Erklärungen und Medikationsplan künftig noch auf der eGK gespeichert werden. Der ePA-Leitfaden sagt nur, dass der eMP nur noch gelesen und durch den digital gestützten Medikationsprozess (dgMP) ersetzt wird.",
  "gemSpec_eGK_Fach_VSDM (1.2.1) beschreibt das Online-Update der Karte aus VSDM 1. Dass die Karte mit VSDM 2.0 nicht mehr aktualisiert wird, steht in gemSpec_VSDM_2 (1.5.0). Nicht geprüft: wie lange beide Verfahren nebeneinander laufen."
 ]
});
TI.ebene({
 "node": "apo",
 "title": "Apotheke",
 "summary": "In der Apotheke arbeitet das Apothekenverwaltungssystem (AVS), das Primärsystem der Apotheke. Es ruft E-Rezepte beim E-Rezept-Fachdienst ab, entweder mit dem Token der Versicherten oder mit ihrer eGK. Nach der Abgabe übermittelt es die Abgabedaten, schließt den Vorgang ab und erhält dafür eine signierte Quittung. Am Fachdienst meldet sich die Apotheke mit ihrer SMC-B an.",
 "src": [
  "eb-ilf-ps-erp-1-14-0"
 ],
 "ext": [
  {
   "id": "egk",
   "n": "eGK der Versicherten",
   "side": "left",
   "node": "egk"
  },
  {
   "id": "vers",
   "n": "Token aus App oder Ausdruck",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "kon",
   "n": "TI-Zugang zum E-Rezept-Fachdienst",
   "side": "right",
   "node": "kon"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst",
   "side": "right",
   "node": "idpd"
  }
 ],
 "parts": [
  {
   "id": "abruf",
   "n": "E-Rezept-Abruf",
   "sub": "per Token oder per eGK",
   "d": "Das E-Rezept-Token enthält die Kennung eines E-Rezepts und einen Zugriffscode (AccessCode). Damit ruft das AVS das Rezept ab und erhält ein Geheimnis (Secret) für die weiteren Schritte. Mit der eGK liest es zuerst die Versichertendaten samt Prüfungsnachweis der Onlineprüfung über den Konnektor und fragt dann die E-Rezepte der Person ab. Statt des Prüfungsnachweises kann auch ein PoPP-Token dienen. Deshalb steht A_22435 im Leitfaden 1.14.0 zweimal: ohne Endung im Abschnitt VSDM für den Abruf mit Prüfungsnachweis und als A_22435-02 im Abschnitt PoPP für den Abruf mit PoPP-Token.",
   "src": [
    "eb-ilf-ps-erp-1-14-0"
   ],
   "links": [
    "abgabe",
    "smcb",
    "kt",
    "ext:vers",
    "ext:kon"
   ],
   "groups": [
    {
     "g": "Abruf per Token",
     "a": [
      "A_19293",
      "A_19558-01",
      "A_19745-01"
     ]
    },
    {
     "g": "Abruf per eGK mit Prüfungsnachweis",
     "a": [
      "A_22435",
      "A_23449-02"
     ]
    },
    {
     "g": "Abruf per eGK mit PoPP-Token",
     "a": [
      "A_22435-02",
      "A_22437-02"
     ]
    }
   ]
  },
  {
   "id": "abgabe",
   "n": "Abgabe und Quittung",
   "sub": "$dispense, $close, Quittung prüfen",
   "d": "Nach der Abgabe übermittelt das AVS die Abgabedaten (Dispensierinformationen) an den Fachdienst und schließt den Vorgang ab. Dafür erhält es eine Quittung, deren Signatur es über den Konnektor prüfen lassen kann. Nicht belieferte E-Rezepte gibt es zurück.",
   "src": [
    "eb-ilf-ps-erp-1-14-0"
   ],
   "links": [
    "ext:kon"
   ],
   "groups": [
    {
     "g": "Abgabe melden",
     "a": [
      "A_26346-01",
      "A_23152"
     ]
    },
    {
     "g": "Abschluss und Quittung",
     "a": [
      "A_27840",
      "A_19289-03",
      "A_20766"
     ]
    }
   ]
  },
  {
   "id": "smcb",
   "n": "SMC-B der Apotheke",
   "sub": "Anmeldung über den IDP-Dienst",
   "d": "Die SMC-B weist die Apotheke als Einrichtung aus. Das AVS liest ihr Authentisierungszertifikat über den Konnektor und lässt die Challenge des zentralen IDP-Dienstes mit der Karte signieren. So erhält es ein Zugriffstoken (ACCESS_TOKEN), das bei jedem Aufruf des Fachdienstes mitgeht.",
   "src": [
    "eb-ilf-ps-erp-1-14-0"
   ],
   "links": [
    "ext:kon",
    "ext:idpd"
   ],
   "groups": [
    {
     "g": "Anmeldung am IDP-Dienst",
     "a": [
      "A_20666-02",
      "A_20665-02",
      "A_20668-01",
      "A_20673-02"
     ]
    }
   ]
  },
  {
   "id": "kt",
   "n": "eHealth-Kartenterminal",
   "sub": "Karten, sichere PIN-Eingabe, Pairing",
   "d": "Das eHealth-Kartenterminal nimmt die Chipkarten auf, etwa eGK, HBA und SMC-B, und wird vom Konnektor über eine TLS-Verbindung im lokalen Netz mit dem Kartenterminal-Protokoll SICCT angesprochen. PINs gibt man im sicheren PIN-Modus am Terminal ein, damit sie nicht in die PC-Umgebung gelangen. Die Identität des Terminals besteht aus einer Gerätekarte (gSMC-KT) und einem Geheimnis, das beim Pairing mit dem Konnektor vereinbart wird.",
   "src": [
    "eb-spec-kt-3-17-1",
    "eb-prodt-kt-1-10-0-0"
   ],
   "links": [
    "ext:egk",
    "ext:kon"
   ],
   "mod": "karten",
   "groups": [
    {
     "g": "Sichere PIN-Eingabe",
     "a": [
      "TIP1-A_2979",
      "TIP1-A_3083"
     ]
    },
    {
     "g": "Verbindung zum Konnektor",
     "a": [
      "TIP1-A_3227",
      "TIP1-A_3046-01",
      "TIP1-A_3043",
      "A_22456"
     ]
    },
    {
     "g": "Karten",
     "a": [
      "TIP1-A_3058",
      "TIP1-A_6720"
     ]
    }
   ]
  }
 ],
 "open": [
  "Nicht geprüft: der Abruf per eGK über eHealth-CardLink (Smartphone statt Kartenterminal).",
  "Nicht gelesen: die Seite des Fachdienstes (gemSpec_FD_eRp), etwa die Prüfung des Prüfungsnachweises beim Abruf per eGK und die Signatur der Quittung.",
  "Die Pairing-AFOs des Kartenterminals (TIP1-A_3043, TIP1-A_3046-01) und A_22456 sind nur mit Titel aus dem Steckbrief bekannt. Die Spezifikation wird vor diesen Kapiteln abgeschnitten."
 ]
});
TI.ebene({
 "node": "praxis",
 "title": "Praxis (Primärsystem)",
 "summary": "Die Praxis arbeitet mit ihrem Primärsystem, der Praxissoftware (PVS, Praxisverwaltungssystem). Es erstellt E-Rezepte, liest und schreibt Dokumente in der ePA und ruft die Versichertenstammdaten ab. Was die Software dafür selbst können muss, legen Implementierungsleitfäden und Steckbriefe der gematik fest. Für Signaturen und den Zugang zur TI nutzt sie den Konnektor oder ein TI-Gateway.",
 "src": [
  "eb-ilf-ps-erp-1-14-0",
  "eb-ilf-ps-epa-4-0-0",
  "eb-spec-vsdm-2-1-5-0"
 ],
 "ext": [
  {
   "id": "egk",
   "n": "eGK",
   "side": "left",
   "node": "egk"
  },
  {
   "id": "hba",
   "n": "HBA / SMC-B",
   "side": "left",
   "node": "hba"
  },
  {
   "id": "kon",
   "n": "Konnektor",
   "side": "right",
   "node": "kon"
  },
  {
   "id": "tig",
   "n": "TI-Gateway",
   "side": "right",
   "node": "tig"
  },
  {
   "id": "zeta",
   "n": "ZETA-Guard",
   "side": "right",
   "node": "zeta"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst",
   "side": "right",
   "node": "idpd"
  }
 ],
 "parts": [
  {
   "id": "pvs",
   "n": "Primärsystem",
   "sub": "Anmeldung, Mandanten, VSDM 2.0",
   "d": "Das Primärsystem ist die Software der Praxis und ruft die Fachanwendungen der TI auf. Für E-Rezept und ePA meldet es sich beim zentralen IDP-Dienst mit der SMC-B an, die Signatur dafür erzeugt die Karte über den Konnektor. Für VSDM 2.0 braucht es einen ZETA-Client (Zero Trust Access, Prüfung jeder einzelnen Anfrage) und schickt ein PoPP-Token als Nachweis des Versorgungskontexts mit.",
   "src": [
    "eb-ilf-ps-erp-1-14-0",
    "eb-ilf-ps-epa-4-0-0",
    "eb-spec-vsdm-2-1-5-0",
    "eb-sst-cs-vsdm-2-1-2-1-0"
   ],
   "links": [
    "erp",
    "epa",
    "kt",
    "ext:kon",
    "ext:tig",
    "ext:zeta",
    "ext:idpd"
   ],
   "groups": [
    {
     "g": "Anmeldung am IDP-Dienst",
     "a": [
      "A_20666-02",
      "A_20665-02"
     ]
    },
    {
     "g": "Mehrere Einrichtungen",
     "a": [
      "A_24401-01"
     ]
    },
    {
     "g": "VSDM 2.0 (kurz)",
     "a": [
      "A_26724",
      "A_26711-01",
      "A_26900-01"
     ]
    }
   ]
  },
  {
   "id": "erp",
   "n": "E-Rezept verordnen",
   "sub": "Bundle, QES, aktivieren, Ausdruck",
   "d": "Das Primärsystem erstellt das E-Rezept als strukturierten Datensatz (Bundle) im Format FHIR, einem Standard für den Austausch von Gesundheitsdaten. Es lässt das Bundle über den Konnektor qualifiziert signieren und aktiviert damit den Vorgang beim E-Rezept-Fachdienst. Für die Versicherte erzeugt es ein E-Rezept-Token mit den Zugriffsdaten, auf Wunsch als Ausdruck.",
   "src": [
    "eb-ilf-ps-erp-1-14-0"
   ],
   "links": [
    "ext:kon"
   ],
   "mod": "erezept",
   "groups": [
    {
     "g": "Erstellen und signieren",
     "a": [
      "A_19275",
      "A_19281-03"
     ]
    },
    {
     "g": "Einstellen und Token",
     "a": [
      "A_19273-01",
      "A_19279",
      "A_19280",
      "A_22503"
     ]
    }
   ]
  },
  {
   "id": "epa",
   "n": "ePA-Modul",
   "sub": "Akte finden, Befugnis, Dokumente",
   "d": "Das Primärsystem ermittelt zuerst, bei welchem Aktensystem die Akte liegt, und baut dann einen verschlüsselten Kanal in die vertrauenswürdige Ausführungsumgebung (VAU) auf. Es meldet sich mit der SMC-B an. Als Befugnis lädt es die mit der SMC-B signierte Prüfziffer aus dem VSDM-Abgleich oder ein PoPP-Token (Proof of Patient Presence, Nachweis des Patientenkontakts) hoch.",
   "src": [
    "eb-ilf-ps-epa-4-0-0"
   ],
   "links": [
    "ext:kon"
   ],
   "mod": "epa",
   "groups": [
    {
     "g": "Akte finden und Kanal",
     "a": [
      "A_24435-02",
      "A_24494"
     ]
    },
    {
     "g": "Befugnis",
     "a": [
      "A_24391",
      "A_27631",
      "A_24400",
      "A_24528"
     ]
    },
    {
     "g": "Dokumente",
     "a": [
      "A_24661-04"
     ]
    }
   ]
  },
  {
   "id": "kt",
   "n": "eHealth-Kartenterminal",
   "sub": "Karten, sichere PIN-Eingabe, Pairing",
   "d": "Das eHealth-Kartenterminal nimmt die Chipkarten auf, etwa eGK, HBA und SMC-B, und wird vom Konnektor über eine TLS-Verbindung im lokalen Netz mit dem Kartenterminal-Protokoll SICCT angesprochen. PINs gibt man im sicheren PIN-Modus am Terminal ein, damit sie nicht in die PC-Umgebung gelangen. Die Identität des Terminals besteht aus einer Gerätekarte (gSMC-KT) und einem Geheimnis, das beim Pairing mit dem Konnektor vereinbart wird.",
   "src": [
    "eb-spec-kt-3-17-1",
    "eb-prodt-kt-1-10-0-0"
   ],
   "links": [
    "ext:egk",
    "ext:hba",
    "ext:kon"
   ],
   "mod": "karten",
   "groups": [
    {
     "g": "Sichere PIN-Eingabe",
     "a": [
      "TIP1-A_2979",
      "TIP1-A_3083"
     ]
    },
    {
     "g": "Verbindung zum Konnektor",
     "a": [
      "TIP1-A_3227",
      "TIP1-A_3046-01",
      "TIP1-A_3043",
      "A_22456"
     ]
    },
    {
     "g": "Karten",
     "a": [
      "TIP1-A_3058",
      "TIP1-A_6720"
     ]
    }
   ]
  }
 ],
 "open": [
  "Die Prüfverfahren der VSDM-2.0-AFOs (Herstellererklärung) stammen aus dem Steckbrief gemSST_CS_VSDM_2, die Texte aus gemSpec_VSDM_2.",
  "Die Pairing-AFOs des Kartenterminals (TIP1-A_3043, TIP1-A_3046-01) und A_22456 sind nur mit Titel aus dem Steckbrief bekannt. Die Spezifikation wird vor diesen Kapiteln abgeschnitten.",
  "Der Steckbrief gemProdT_KT (12.02.2024) bezieht sich auf gemSpec_KT 3.17.0, aktuell ist 3.17.1.",
  "Nicht geprüft: Kartenszene „Zero Trust“, Schritt 1 (Geräteregistrierung, TPM-Attestierung). Das gehört zum Baustein ZETA-Guard.",
  "Nicht geprüft: Kartenszene „KIM an die Kasse“, Schritt 2. Offen ist auch, ob die eAU als Dokument eine eigene Signatur der Ärztin trägt, getrennt von der Signatur der KIM-Nachricht mit der SMC-B."
 ]
});
TI.ebene({
 "node": "hba",
 "title": "HBA / SMC-B",
 "summary": "Der elektronische Heilberufsausweis (HBA) ist die Chipkarte einer Person mit Heilberuf, etwa einer Ärztin. Er enthält eine Signaturanwendung für qualifizierte elektronische Signaturen (QES) sowie Schlüssel für Authentisierung und Verschlüsselung. Die SMC-B (Security Module Card Typ B) ist die Institutionskarte einer Einrichtung wie Praxis oder Apotheke, ihre Zertifikate enthalten die Telematik-ID und den Typ der Einrichtung. Beide Karten geben Kartenherausgeber aus, und beide werden mit einer eigenen PIN in Betrieb genommen.",
 "src": [
  "eb-spec-hba-objsys-g2-1-5-3-0",
  "eb-prodt-hba-g2-1-4-8-0-0",
  "eb-prodt-smc-b-g2-1-4-10-0-0",
  "spec-pki",
  "eb-atik-smc-b-pdf"
 ],
 "ext": [
  {
   "id": "praxis",
   "n": "Praxis (Primärsystem)",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "apo",
   "n": "Apotheke (AVS)",
   "side": "left",
   "node": "apo"
  },
  {
   "id": "kon",
   "n": "Konnektor",
   "side": "right",
   "node": "kon"
  },
  {
   "id": "egk",
   "n": "eGK (Card-to-Card)",
   "side": "right",
   "node": "egk"
  }
 ],
 "parts": [
  {
   "id": "hba",
   "n": "HBA (Heilberufsausweis)",
   "sub": "QES, Authentisierung, Verschlüsselung",
   "d": "Der HBA gehört einer Person. Im Ordner DF.QES liegen Schlüssel, Zertifikat und eine eigene PIN für qualifizierte Signaturen, etwa für E-Rezepte, im Ordner DF.ESIGN Schlüssel für Authentisierung und Verschlüsselung. Ein CV-Schlüssel erlaubt die Rollenprüfung gegenüber der eGK.",
   "src": [
    "eb-spec-hba-objsys-g2-1-5-3-0",
    "eb-prodt-hba-g2-1-4-8-0-0",
    "eb-prodt-hba-objsys-g2-1-4-8-0-0"
   ],
   "links": [
    "ausgabe",
    "ext:praxis",
    "ext:kon",
    "ext:egk"
   ],
   "groups": [
    {
     "g": "Qualifizierte Signatur (DF.QES)",
     "a": [
      "Card-G2-A_3629-01",
      "Card-G2-A_2088-01",
      "Card-G2-A_3299"
     ]
    },
    {
     "g": "Authentisierung und Verschlüsselung (DF.ESIGN)",
     "a": [
      "Card-G2-A_3639-02",
      "Card-G2-A_3641-02"
     ]
    },
    {
     "g": "PIN und Kartenprüfung",
     "a": [
      "Card-G2-A_2069",
      "Card-G2-A_2072",
      "Card-G2-A_3007"
     ]
    }
   ]
  },
  {
   "id": "smcb",
   "n": "SMC-B (Institutionskarte)",
   "sub": "Identität der Einrichtung",
   "d": "Die SMC-B weist eine Einrichtung aus, etwa eine Praxis oder Apotheke, ihre Zertifikate tragen die Telematik-ID und den Typ der Einrichtung. Mit ihren Schlüsseln meldet sich das Primärsystem an Fachdiensten an, signiert im Namen der Einrichtung (Organisationssignatur, OSIG) und entschlüsselt Nachrichten. Für Krankenkassen gibt es eine eigene Variante, die SMC-B KTR.",
   "src": [
    "eb-prodt-smc-b-g2-1-4-10-0-0",
    "spec-pki",
    "eb-ilf-ps-erp-1-14-0",
    "eb-fachportal-smc-b"
   ],
   "links": [
    "ausgabe",
    "ext:praxis",
    "ext:apo",
    "ext:kon"
   ],
   "groups": [
    {
     "g": "Identität und Telematik-ID",
     "a": [
      "GS-A_4585",
      "GS-A_4710-02",
      "GS-A_4587"
     ]
    },
    {
     "g": "Schlüssel und Zertifikate",
     "a": [
      "Card-G2-A_3661",
      "Card-G2-A_3659",
      "Card-G2-A_3663"
     ]
    },
    {
     "g": "PIN der Einrichtung",
     "a": [
      "Card-G2-A_3351"
     ]
    }
   ]
  },
  {
   "id": "ausgabe",
   "n": "Ausgabe und Freischaltung",
   "sub": "Kartenherausgeber, PIN-Brief",
   "d": "Kartenherausgeber geben HBA und SMC-B aus, Karte und PIN-Brief kommen getrennt. Ein Merkblatt der gematik beschreibt das für die SMC-B von Gesundheitsämtern so: Zuerst wird die Karte im Portal des Anbieters freigeschaltet. Danach ersetzt man die Transport-PIN aus dem PIN-Brief durch eine eigene PIN mit 6 bis 8 Ziffern.",
   "src": [
    "eb-spec-pinpuk-ti-1-3-1",
    "eb-atik-smc-b-pdf",
    "eb-prodt-hba-g2-1-4-8-0-0"
   ],
   "links": [],
   "groups": [
    {
     "g": "PIN und PIN-Brief",
     "a": [
      "GS-A_2228",
      "GS-A_2232",
      "GS-A_5085"
     ]
    },
    {
     "g": "Zertifikate",
     "a": [
      "GS-A_5020"
     ]
    }
   ]
  }
 ],
 "open": [
  "Nicht gelesen: die Texte der AFOs zu DF.QES und DF.ESIGN (HBA) und zu DF.ESIGN und PIN.SMC (SMC-B), weil die Spezifikationen nach 120.000 Zeichen abgeschnitten werden. Diese AFOs stehen daher ohne Erklärung.",
  "Die Titel der K_Initialisierung-AFOs des HBA stammen aus dem Steckbrief des HBA-Objektsystems (Stand 2022, bezogen auf Spezifikation 5.2.0). Die aktuelle Spezifikation ist 5.3.0.",
  "Nicht gelesen: wie viele Signaturen nach einer PIN-Eingabe möglich sind (Datei EF.SSEC, Komfortsignatur).",
  "Welche Stellen für welche Sektoren Kartenherausgeber sind, ist nur für den Öffentlichen Gesundheitsdienst (gematik) belegt.",
  "GS-A_5020 (gemRL_TSL_SP_CP) ist nur mit Titel aus den Steckbriefen von HBA und SMC-B bekannt. Die aktuelle Fassung von gemRL_TSL_SP_CP wurde nicht geöffnet.",
  "Nicht gelesen: die Spezifikation des SMC-B-Objektsystems. Die SMC-B-AFOs stammen aus dem Steckbrief gemProdT_SMC-B_G2_1, der sich auf gemSpec_SMC-B_ObjSys_G2_1 5.2.0 bezieht."
 ]
});
TI.ebene({
 "node": "kon",
 "title": "Konnektor",
 "summary": "Der Konnektor ist die dezentrale Komponente, die Clientsysteme wie das Primärsystem einer Praxis sicher an die TI anbindet. Er besteht aus dem Netzkonnektor mit VPN-Zugang, Firewall, Zeit- und Namensdienst und dem Anwendungskonnektor mit Basisdiensten wie Karten-, Signatur- und Verschlüsselungsdienst sowie den Fachmodulen VSDM, AMTS und NFDM. Seine Geräteidentität steckt auf der fest eingebauten Chipkarte gSMC-K. Die Sicherheit weist der Hersteller mit einer Common-Criteria-Zertifizierung nach den Schutzprofilen für Netzkonnektor und Konnektor nach.",
 "src": [
  "spec-kon",
  "eb-prodt-kon-ptv6-1-0-0"
 ],
 "ext": [
  {
   "id": "ps",
   "n": "Primärsystem im Praxisnetz",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "kt",
   "n": "Kartenterminals mit eGK, HBA und SMC-B",
   "side": "left",
   "node": null
  },
  {
   "id": "ti",
   "n": "TI über VPN-Zugangsdienst",
   "side": "right",
   "node": null
  },
  {
   "id": "sis",
   "n": "Internet über SIS",
   "side": "right",
   "node": null
  }
 ],
 "parts": [
  {
   "id": "nk",
   "n": "Netzkonnektor",
   "sub": "VPN, Firewall, Zeit- und Namensdienst",
   "d": "Der Netzkonnektor verbindet das lokale Netz der Praxis mit der zentralen TI. Dafür baut er einen VPN-Tunnel, also eine verschlüsselte Verbindung, zum VPN-Konzentrator der TI auf und bei Bedarf einen zweiten zum Sicheren Internet Service (SIS). Dazu kommen eine Firewall sowie ein Zeit- und ein Namensdienst (DNS) für das lokale Netz.",
   "src": [
    "spec-kon",
    "eb-prodt-kon-ptv6-1-0-0"
   ],
   "links": [
    "ak",
    "gsmck",
    "ext:ps",
    "ext:ti",
    "ext:sis"
   ],
   "groups": [
    {
     "g": "VPN zur TI und zum SIS",
     "a": [
      "TIP1-A_4783",
      "TIP1-A_4784",
      "A_17085",
      "A_22970"
     ]
    },
    {
     "g": "Firewall",
     "a": [
      "TIP1-A_4744",
      "TIP1-A_4746"
     ]
    },
    {
     "g": "Zeit und Namen",
     "a": [
      "TIP1-A_4795",
      "TIP1-A_4796"
     ]
    }
   ]
  },
  {
   "id": "ak",
   "n": "Anwendungskonnektor",
   "sub": "Primärsystem, Karten, Kartenterminals",
   "d": "Der Anwendungskonnektor bietet dem Primärsystem anwendungsnahe Basisdienste über Web-Services an. Bei jedem Aufruf prüft er, ob das aufrufende System zugreifen darf. Über den Kartenterminal- und den Kartendienst spricht er eGK, HBA und SMC-B in den Kartenterminals an, die vorher einmalig mit ihm gekoppelt werden (Pairing). Sein Systeminformationsdienst meldet Zustände und Ereignisse des Konnektors.",
   "src": [
    "spec-kon",
    "eb-prodt-kon-ptv6-1-0-0"
   ],
   "links": [
    "ext:ps",
    "ext:kt",
    "sig",
    "fm",
    "nk"
   ],
   "groups": [
    {
     "g": "Zugang für Primärsysteme",
     "a": [
      "TIP1-A_4515",
      "TIP1-A_4516",
      "TIP1-A_4524-03"
     ]
    },
    {
     "g": "Karten und Kartenterminals",
     "a": [
      "TIP1-A_4548-03",
      "TIP1-A_4545-04"
     ]
    },
    {
     "g": "Zustände und Ereignisse",
     "a": [
      "TIP1-A_4508",
      "TIP1-A_4512-06"
     ]
    }
   ]
  },
  {
   "id": "sig",
   "n": "Signatur- und Verschlüsselungsdienst",
   "sub": "QES, Verschlüsselung, Zertifikatsprüfung",
   "d": "Der Signaturdienst erstellt und prüft elektronische Signaturen, zum Beispiel die qualifizierte elektronische Signatur (QES) einer Ärztin mit ihrem HBA für ein E-Rezept. Bei der Komfortsignatur reicht eine PIN-Eingabe für mehrere Signaturen, begrenzt durch Zeit und Anzahl. Der Verschlüsselungsdienst verschlüsselt Dokumente hybrid, das heißt mit einem symmetrischen Schlüssel, der für jeden Empfänger mit dessen Zertifikat geschützt wird. Der Zertifikatsdienst prüft Zertifikate anhand der Vertrauensliste der TI (TSL).",
   "src": [
    "spec-kon",
    "eb-prodt-kon-ptv6-1-0-0"
   ],
   "links": [
    "ak",
    "gsmck",
    "ext:kt"
   ],
   "groups": [
    {
     "g": "Signieren",
     "a": [
      "TIP1-A_4655-04",
      "TIP1-A_4649-03",
      "A_19102-05"
     ]
    },
    {
     "g": "Verschlüsseln",
     "a": [
      "TIP1-A_4616-04",
      "TIP1-A_4621-06"
     ]
    },
    {
     "g": "Zertifikate prüfen",
     "a": [
      "TIP1-A_4696-04",
      "TIP1-A_4693-02"
     ]
    },
    {
     "g": "Missbrauch erkennen",
     "a": [
      "TIP1-A_4597"
     ]
    }
   ]
  },
  {
   "id": "gsmck",
   "n": "gSMC-K",
   "sub": "Geräteidentität des Konnektors",
   "d": "Die gSMC-K ist eine fest eingebaute Chipkarte. Sie enthält das geheime Schlüsselmaterial der Geräteidentitäten des Konnektors, zum Beispiel für die Anmeldung gegenüber Primärsystemen, und der Signaturanwendungskomponente. Die gSMC-K ist ein eigener Produkttyp, gilt im Konnektor aber als Verbaukomponente.",
   "src": [
    "spec-kon",
    "eb-prodt-kon-ptv6-1-0-0"
   ],
   "links": [
    "nk",
    "ak",
    "sig"
   ],
   "groups": [
    {
     "g": "Identität des Konnektors",
     "a": [
      "TIP1-A_4503",
      "A_21760-02",
      "A_21749-05"
     ]
    },
    {
     "g": "Schutz der Karte",
     "a": [
      "TIP1-A_4505",
      "TIP1-A_5543",
      "TIP1-A_4691-01"
     ]
    }
   ]
  },
  {
   "id": "fm",
   "n": "Fachmodule",
   "sub": "VSDM, AMTS und NFDM",
   "d": "Fachmodule sind fester Bestandteil des Konnektors und unterstützen eine Fachanwendung direkt in der Praxis. Der aktuelle Konnektor enthält Fachmodule für das Versichertenstammdatenmanagement (VSDM), die Arzneimitteltherapiesicherheit (AMTS) und das Notfalldatenmanagement (NFDM). Das Primärsystem ruft sie über SOAP-Web-Services auf.",
   "src": [
    "spec-kon",
    "eb-prodt-kon-ptv6-1-0-0",
    "eb-spec-fm-vsdm-2-9-0"
   ],
   "links": [
    "ak",
    "nk",
    "ext:kt"
   ],
   "groups": [
    {
     "g": "Fachmodule im Konnektor",
     "a": [
      "A_15607",
      "TIP1-A_4818",
      "TIP1-A_7255"
     ]
    },
    {
     "g": "Beispiel Fachmodul VSDM",
     "a": [
      "A_23020"
     ]
    }
   ]
  },
  {
   "id": "mgmt",
   "n": "Konnektormanagement",
   "sub": "Administration, Konfiguration, Updates",
   "d": "Über das Konnektormanagement verwalten Administratoren den gesamten Konnektor. Sie richten Netz, Kartenterminals und Fachmodule ein, sichern die Konfiguration und spielen Software-Aktualisierungen ein. Die Managementschnittstelle ist gegen unberechtigten Zugang geschützt.",
   "src": [
    "spec-kon",
    "eb-prodt-kon-ptv6-1-0-0"
   ],
   "links": [
    "nk",
    "ak",
    "fm"
   ],
   "groups": [
    {
     "g": "Zugang zum Management",
     "a": [
      "TIP1-A_4806-01",
      "TIP1-A_4808-02"
     ]
    },
    {
     "g": "Konfiguration und Updates",
     "a": [
      "TIP1-A_4814",
      "TIP1-A_4832-02"
     ]
    },
    {
     "g": "Betriebszustand",
     "a": [
      "TIP1-A_4509"
     ]
    }
   ]
  }
 ],
 "open": [
  "Die AFO-Texte aus Kapitel 4 der gemSpec_Kon (Netzkonnektor, Basisdienste, Fachmodule, Management) konnten nicht gelesen werden. Das Abrufwerkzeug liefert nur die ersten rund 120.000 Zeichen, der lesbare Text endet in Kapitel 3.4. Nummern und Titel dieser AFOs stammen deshalb aus dem Steckbrief gemProdT_Kon_PTV6, das Feld what fehlt dort. Gelesen wurden nur AFOs aus den Kapiteln 3.2 bis 3.4 (gSMC-K, Bootup, Betriebszustand). Für die Teile sig, mgmt und fm liegt deshalb nur je ein AFO-Text vor (bei fm aus gemSpec_FM_VSDM 2.9.0).",
  "Für die aus der Spezifikation gelesenen AFOs A_17085, A_22970, TIP1-A_4508, TIP1-A_4509, TIP1-A_4512-06 und TIP1-A_4597 wurde das Prüfverfahren im Steckbrief nicht nachgeschlagen, das Feld check fehlt dort.",
  "Im Steckbrief gemProdT_Kon_PTV6 waren die Tabellen der Herstellererklärungen (3.1.2, 3.2.4) und der Prozessprüfung nicht lesbar. Weitere Prüfverfahren je AFO sind daher möglich. Laut Abschnitt 3.2.1 wird die Sicherheit insgesamt über eine CC-Zertifizierung nach den Schutzprofilen PP_NK und PP_KON nachgewiesen, Abschnitt 3.2.3 (Sicherheitsgutachten) betrifft nur die Herausgabe der gSMC-K.",
  "Ältere Konnektor-Steckbriefe (gemProdT_Kon_PTV5, gemProdT_Kon_PTV5Plus) wurden nicht ausgewertet. Für den Highspeed-Konnektor gelten teils neuere Fassungen derselben AFOs, zum Beispiel TIP1-A_4693-03 statt TIP1-A_4693-02.",
  "Kartenszene „KIM an die Kasse“, Schritt 1 (Konnektor zum Verzeichnisdienst): Nicht geprüft ist, ob das Clientmodul oder das Mailprogramm der Praxis die Adresse im Verzeichnisdienst sucht (gemSpec_CM_KOMLE nicht gelesen). Der Schritt ist daher nicht bewertet.",
  "Anführungszeichen in TUC-Titeln (mal „…“, mal „…” oder „…\") sind so übernommen, wie sie im Steckbrief-PDF erkannt wurden. Typografische Abweichungen zum Original sind möglich."
 ]
});
TI.ebene({
 "node": "tig",
 "title": "TI-Gateway",
 "summary": "Das TI-Gateway ist ein zentraler Zugang zur TI, der den Konnektor vor Ort ersetzen kann. Ein Anbieter betreibt in seinem Rechenzentrum ein Zugangsmodul mit Nutzerportal und VPN-Zugang sowie Highspeed-Konnektoren (HSK), auf denen jeder Kunde eigene virtuelle Konnektor-Instanzen erhält. Die Einrichtung verbindet sich per VPN über das Internet, ihre Kartenterminals bleiben vor Ort, und das TI-Gateway ist über einen sicheren zentralen Zugangspunkt (SZZP) an die TI angebunden. Lokale Konnektorfunktionen wie der Schutz des Praxisnetzes, der Sichere Internet Service und der Zeitdienst entfallen und müssen anders gelöst werden.",
 "src": [
  "eb-f-ti-gateway-1-8-0",
  "eb-f-highspeed-konnektor-1-9-0"
 ],
 "ext": [
  {
   "id": "le",
   "n": "Einrichtung mit Primärsystem und Kartenterminals",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "ti",
   "n": "TI über SZZP",
   "side": "right",
   "node": null
  }
 ],
 "parts": [
  {
   "id": "portal",
   "n": "Nutzerportal und Onboarding",
   "sub": "Registrierung, 2FA, VPN-Profile",
   "d": "Das Zugangsmodul ist der Eingang des TI-Gateways. In seinem Nutzerportal registriert sich die Einrichtung und meldet sich mit zwei Faktoren an. Nach Vertragsabschluss erzeugt das Zugangsmodul die HSK-Instanzen der Einrichtung und stellt ein VPN-Profil bereit, mit dem sie sich verbindet.",
   "src": [
    "eb-f-ti-gateway-1-8-0",
    "eb-prodt-ti-gateway-zugangsmodul-1-0-0"
   ],
   "links": [
    "ext:le",
    "vpn",
    "hsk",
    "hsm"
   ],
   "groups": [
    {
     "g": "Anmeldung am Portal",
     "a": [
      "A_23241",
      "A_23242",
      "A_23338"
     ]
    },
    {
     "g": "Instanzen und VPN-Profile",
     "a": [
      "A_23363-01",
      "A_23353-01",
      "A_23281"
     ]
    }
   ]
  },
  {
   "id": "vpn",
   "n": "VPN-Zugang",
   "sub": "VPN, SMC-B-Prüfung, Paketfilter",
   "d": "Der VPN-Server des Zugangsmoduls nimmt die Verbindungen der Einrichtungen aus dem Internet an. Zu den HSK-Instanzen kommt man nur durch einen VPN-Tunnel, bei dem sich beide Seiten mit Schlüsselpaaren ausweisen. Den Weg zu offenen Fachdiensten gibt das Zugangsmodul erst nach Prüfung der SMC-B frei, und zentrale Dienste sind aus dem Internet und den Nutzernetzen nicht direkt erreichbar.",
   "src": [
    "eb-f-ti-gateway-1-8-0",
    "eb-prodt-ti-gateway-zugangsmodul-1-0-0"
   ],
   "links": [
    "ext:le",
    "hsk",
    "ext:ti",
    "portal"
   ],
   "groups": [
    {
     "g": "VPN-Kanal",
     "a": [
      "A_23351",
      "A_23375",
      "A_23376",
      "A_23380"
     ]
    },
    {
     "g": "Netzzugang und Filter",
     "a": [
      "A_23243",
      "A_23343",
      "A_23394-02",
      "TIP1-A_4338-01"
     ]
    }
   ]
  },
  {
   "id": "hsk",
   "n": "Highspeed-Konnektor (HSK)",
   "sub": "Virtuelle Konnektor-Instanzen je Kunde",
   "d": "Der Highspeed-Konnektor ist eine hochverfügbare Konnektorlösung auf Serverhardware im Rechenzentrum. Jeder Kunde erhält eigene virtuelle Konnektor-Instanzen, die sicher voneinander getrennt sind und dieselben Schnittstellen bieten wie ein Konnektor vor Ort. Die Kartenterminals der Einrichtung werden mit ihrer Instanz gekoppelt.",
   "src": [
    "eb-f-highspeed-konnektor-1-9-0",
    "eb-f-ti-gateway-1-8-0",
    "eb-prodt-kon-highspeed-1-0-0"
   ],
   "links": [
    "vpn",
    "hsm",
    "ext:ti"
   ],
   "groups": [
    {
     "g": "Mandanten trennen",
     "a": [
      "A_22041",
      "TIP1-A_4820-02",
      "A_23159"
     ]
    },
    {
     "g": "Schnittstellen und Dienste",
     "a": [
      "A_21988-01",
      "A_23303",
      "A_22338-01",
      "A_21854"
     ]
    }
   ]
  },
  {
   "id": "hsm",
   "n": "HSM",
   "sub": "Geräte- und Institutionsidentitäten",
   "d": "Statt vieler gSMC-K nutzt der HSK ein zertifiziertes Hardware-Sicherheitsmodul (HSM) für seine Geräteidentitäten. Optional kann das HSM als HSM-B auch die Institutionsidentität einer Einrichtung halten, also die Schlüssel, die sonst auf der SMC-B-Karte liegen. Diese Identitäten werden den virtuellen Instanzen zugeordnet, und der Betreiber darf nicht auf das HSM zugreifen.",
   "src": [
    "eb-f-highspeed-konnektor-1-9-0",
    "eb-f-personalisierung-hsm-b-1-7-1",
    "eb-prodt-kon-highspeed-1-0-0"
   ],
   "links": [
    "hsk",
    "portal"
   ],
   "groups": [
    {
     "g": "Geräteidentität und Verwaltung",
     "a": [
      "TIP1-A_4503-04",
      "A_23359-04"
     ]
    },
    {
     "g": "Institutionsidentitäten (HSM-B)",
     "a": [
      "A_23654",
      "A_23628",
      "A_23631",
      "A_24016"
     ]
    }
   ]
  },
  {
   "id": "betrieb",
   "n": "Betrieb beim Anbieter",
   "sub": "Angriffe abwehren, Rollen trennen",
   "d": "Der Anbieter betreibt das TI-Gateway im Rechenzentrum und muss es aktiv schützen. Er wehrt Überlastangriffe (DDoS) ab, reagiert auf Angriffe aus Nutzernetzen und meldet Bedrohungen an das zentrale Security Monitoring der TI. Rollen werden getrennt, damit zum Beispiel Betriebspersonal nicht zugleich eine Kundeninstanz administriert.",
   "src": [
    "eb-f-ti-gateway-1-8-0",
    "eb-anbt-ti-gateway-1-1-0"
   ],
   "links": [
    "portal",
    "vpn",
    "hsk"
   ],
   "groups": [
    {
     "g": "Angriffe abwehren",
     "a": [
      "A_23248",
      "A_23249",
      "A_23392",
      "A_23457"
     ]
    },
    {
     "g": "Rollen trennen",
     "a": [
      "A_23237",
      "A_23494"
     ]
    }
   ]
  }
 ],
 "open": [
  "Die AFO-Texte von TIP1-A_4338-01, A_23338, A_23303, TIP1-A_4820-02, TIP1-A_4503-04, A_23631, A_23249, A_23457 und A_23494 wurden nicht gelesen, daher fehlt dort what.",
  "Im Steckbrief gemProdT_Kon_Highspeed meldete das Abrufwerkzeug Tabelle 7 als Abschnitt 3.2.1 Beschleunigte Sicherheitszertifizierung (BSZ) und Tabelle 8 als 3.2.2 Prüfung durch CC-Prüfstelle. Die Zuordnung der Prüfverfahren hängt an dieser Lesart.",
  "Für A_23159 wurde kein Prüfverfahren in den gelesenen Steckbriefen gefunden. A_23237 stand laut HTML-Abruf zusätzlich unter Anbietererklärung betriebliche Eignung, das wurde nicht erneut geprüft.",
  "Die optionale Anbindung von Cloud-Primärsystemen (z. B. A_28377, A_26391, A_26353) und der VSDM-Intermediär samt http-Proxy wurden nicht als eigene Teile aufgenommen.",
  "Der Text von A_22338-01 nennt laut Abruf ein Aktualisierungsintervall von 6 Stunden, der Titel sagt täglich. Im Feld what steht deshalb nur die 24-Stunden-Grenze."
 ]
});
TI.ebene({
 "node": "bc",
 "title": "Basis-Consumer",
 "summary": "Der Basis-Consumer ist ein Produkttyp der TI-Plattform, den ein Anbieter in einem Rechenzentrum betreibt. Über ihn nehmen berechtigte Organisationen des Gesundheitswesens, etwa Kostenträger, an KIM teil und nutzen Basisdienste wie Signatur, Verschlüsselung und Zertifikatsprüfung, deren Schlüssel in einem Hardware-Sicherheitsmodul (HSM) liegen. An die zentrale TI ist er über einen sicheren zentralen Zugangspunkt (SZZP) angebunden. Fachmodule wie der Konnektor hat er nicht. Im Systemüberblick seiner Spezifikation steht: „Der Zugriff auf Fachanwendungen der TI ist dieser Nutzergruppe nicht gestattet.“ Dieser Satz ist keine AFO. Für das E-Rezept zu DiGA legt das Feature-Dokument gemF_eRp_DiGA fest: Das Clientsystem der Kasse verbindet sich über den Basis-Consumer mit dem zentralen Netz der TI. Er dient dort der Anbindung an IDP-Dienst und E-Rezept-Fachdienst, die Anmeldung am IDP-Dienst signiert er mit der SM-B KTR.",
 "src": [
  "spec-bc",
  "eb-f-erp-diga-1-0-0"
 ],
 "ext": [
  {
   "id": "cs",
   "n": "Clientsysteme der Kasse, z. B. Mailsystem",
   "side": "left",
   "node": "kk"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst (E-Rezept für DiGA)",
   "side": "left",
   "node": "idpd"
  },
  {
   "id": "ti",
   "n": "Zentrales Netz der TI über SZZP",
   "side": "right",
   "node": null
  },
  {
   "id": "kim",
   "n": "KIM-Fachdienst",
   "side": "right",
   "node": "kim"
  },
  {
   "id": "vzd",
   "n": "Verzeichnisdienst (VZD)",
   "side": "right",
   "node": "vzd"
  },
  {
   "id": "wanda",
   "n": "WANDA-Netze",
   "side": "right",
   "node": null
  }
 ],
 "parts": [
  {
   "id": "netz",
   "n": "Netzanschluss",
   "sub": "SZZP, NAT, feste Routen",
   "d": "Der Basis-Consumer ist über einen sicheren zentralen Zugangspunkt (SZZP) an das zentrale Netz der TI und an die WANDA-Netze angebunden. Interne Adressen setzt er per NAT (Network Address Translation) auf zugeteilte Adressen um. Er arbeitet nur mit IPv4 und mit fest eingerichteten Routen.",
   "src": [
    "spec-bc",
    "eb-anbt-basis-consumer-1-0-0",
    "eb-prodt-basis-consumer-1-0-0"
   ],
   "links": [
    "fw",
    "ext:ti",
    "ext:kim",
    "ext:vzd",
    "ext:wanda"
   ],
   "groups": [
    {
     "g": "Erlaubte Ziele",
     "a": [
      "A_17415-01",
      "A_17411-01",
      "A_21998-01"
     ]
    },
    {
     "g": "Adressen und Routen",
     "a": [
      "A_17400-02",
      "A_17405-01",
      "A_17406-01"
     ]
    }
   ]
  },
  {
   "id": "fw",
   "n": "Firewall",
   "sub": "Default-Deny und Protokollierung",
   "d": "Eine Firewall lässt nur ausdrücklich erlaubten Verkehr durch und verwirft alles andere ohne Antwort. Sie protokolliert verworfene Pakete und Änderungen an ihrer Konfiguration. Pakete, bei denen der Absender selbst den Weg durchs Netz vorgibt (Source Route), werden nicht weitergeleitet.",
   "src": [
    "spec-bc",
    "eb-anbt-basis-consumer-1-0-0"
   ],
   "links": [
    "netz",
    "km",
    "infra",
    "ext:cs"
   ],
   "groups": [
    {
     "g": "Filtern und Protokollieren",
     "a": [
      "A_17417-01",
      "A_17424-01",
      "A_17397-01"
     ]
    }
   ]
  },
  {
   "id": "krypto",
   "n": "Basisdienste",
   "sub": "Signatur, Verschlüsselung, Zertifikate",
   "d": "Über die Clientsystemschnittstelle bietet der Basis-Consumer kryptographische Basisdienste an. Er verschlüsselt und entschlüsselt Dokumente hybrid, erstellt nicht qualifizierte elektronische Signaturen (nonQES) und prüft Zertifikate der TI. Mit der Operation ExternalAuthenticate meldet sich eine Kasse zum Beispiel am IDP-Dienst an, etwa für E-Rezepte zu DiGA.",
   "src": [
    "spec-bc",
    "eb-prodt-basis-consumer-1-0-0",
    "eb-f-erp-diga-1-0-0"
   ],
   "links": [
    "ext:cs",
    "hsm",
    "km",
    "ext:idpd"
   ],
   "groups": [
    {
     "g": "Verschlüsseln",
     "a": [
      "A_17510-05",
      "A_17515-03"
     ]
    },
    {
     "g": "Signieren und Anmelden",
     "a": [
      "A_17525-04",
      "A_17578-04"
     ]
    },
    {
     "g": "Zertifikate prüfen",
     "a": [
      "A_17429-02"
     ]
    }
   ]
  },
  {
   "id": "hsm",
   "n": "HSM",
   "sub": "Schlüssel der SMC-B im HSM",
   "d": "Die privaten Schlüssel der Organisation liegen in einem geprüften Hardware-Sicherheitsmodul (HSM) oder wahlweise auf einer SMC-B-Karte. Ein Basis-Consumer für Kostenträger nutzt dafür das Schlüsselmaterial der SMC-B-KTR. Jeder Nutzer darf nur seine eigenen Identitäten verwenden.",
   "src": [
    "spec-bc",
    "eb-anbt-basis-consumer-1-0-0",
    "eb-prodt-basis-consumer-1-0-0"
   ],
   "links": [
    "krypto",
    "km"
   ],
   "groups": [
    {
     "g": "Schlüssel sicher aufbewahren",
     "a": [
      "A_17598",
      "A_17599",
      "A_18195"
     ]
    },
    {
     "g": "Zugriff auf das HSM",
     "a": [
      "A_24024",
      "A_24025",
      "A_30606"
     ]
    }
   ]
  },
  {
   "id": "km",
   "n": "Clientmodul KOM-LE",
   "sub": "KIM-Nachrichten senden und abholen",
   "d": "Das Clientmodul KOM-LE bindet die Mailsysteme der Organisation an KIM an. KOM-LE ist die frühere Bezeichnung von KIM, die in den Spezifikationen weiter verwendet wird. Ausgehende Nachrichten nimmt das Clientmodul per SMTP an, signiert und verschlüsselt sie. Beim Abholen per POP3 entschlüsselt es die Nachrichten mit den Diensten des Basis-Consumers und prüft die Signatur.",
   "src": [
    "spec-bc",
    "eb-prodt-basis-consumer-1-0-0"
   ],
   "links": [
    "ext:cs",
    "ext:kim",
    "krypto",
    "hsm",
    "fw"
   ],
   "mod": "kim",
   "groups": [
    {
     "g": "Senden",
     "a": [
      "A_17300",
      "A_17306"
     ]
    },
    {
     "g": "Abholen und Entschlüsseln",
     "a": [
      "A_17328",
      "A_17504",
      "A_17337"
     ]
    }
   ]
  },
  {
   "id": "infra",
   "n": "Namens-, Zeit- und Verzeichnisdienst",
   "sub": "DNS, Zeit, LDAP-Proxy zum VZD",
   "d": "Für das lokale Netz bietet der Basis-Consumer einen Caching-Nameserver, der Anfragen für die TI an deren DNS-Server weiterleitet. Seine Uhr muss er genau halten. Über den LDAP-Proxy können Clientsysteme im Verzeichnisdienst der TI (VZD) suchen, zum Beispiel nach KIM-Adressen und Zertifikaten.",
   "src": [
    "spec-bc",
    "eb-prodt-basis-consumer-1-0-0"
   ],
   "links": [
    "ext:cs",
    "ext:vzd",
    "fw",
    "km"
   ],
   "groups": [
    {
     "g": "Namen und Zeit",
     "a": [
      "A_17498",
      "A_17499",
      "A_17485"
     ]
    },
    {
     "g": "Verzeichnisdienst",
     "a": [
      "A_17341-01"
     ]
    }
   ]
  }
 ],
 "open": [
  "A_24026 (private Schlüssel für KIM-CM-TLS) steht im Sicherheitsgutachten des Anbieters, der Titel war in der Quelle aber abgeschnitten. Die AFO wurde deshalb weggelassen.",
  "KOM-LE-A_2022 (Verschlüsseln mit C.HCI.ENC bzw. C.HP.ENC) erscheint in der Spezifikation als -01, im Produkttypsteckbrief als -02. Die AFO wurde deshalb weggelassen.",
  "Die Quellen widersprechen sich teilweise: gemSpec_Basis_Consumer schließt Fachanwendungen für diese Nutzergruppe aus, gemF_eRp_DiGA (Version 1.0.0 von 2024) nutzt den Basis-Consumer als Netzzugang der Kasse zu IDP-Dienst und E-Rezept-Fachdienst. Welche Regel im Einzelfall gilt, wurde nicht weiter geklärt.",
  "Ob Kostenträger den Basis-Consumer auch für die ePA nutzen, etwa zum Einstellen von Abrechnungsdaten, wurde nicht geprüft.",
  "Die AFO-Texte wurden über ein Abrufwerkzeug gelesen, das Zitate kürzt. Die Felder what geben den Kern der AFO wieder, nicht jede Einzelheit."
 ]
});
TI.ebene({
 "node": "popp",
 "title": "PoPP-Dienst",
 "summary": "Der PoPP-Dienst (Proof of Patient Presence, Nachweis des Patientenkontakts) bestätigt, dass eine versicherte Person gerade in einer Einrichtung versorgt wird. Dazu schickt er über das Primärsystem Kartenkommandos an die eGK, prüft die Echtheit der Karte und ihr Zertifikat und stellt ein signiertes PoPP-Token aus. Fachdienste wie VSDM 2.0 prüfen das Token mit den veröffentlichten Schlüsseln des Dienstes. In Stufe 1 wird die eGK in der Einrichtung gelesen, kontaktbehaftet oder kontaktlos; GesundheitsID und Fernversorgung folgen in Stufe 2.",
 "src": [
  "spec-popp",
  "eb-spec-ilf-popp-client-github-der-gematik"
 ],
 "ext": [
  {
   "id": "praxis",
   "n": "Primärsystem mit PoPP-Client",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "egk",
   "n": "eGK im Kartenleser",
   "side": "left",
   "node": "egk"
  },
  {
   "id": "zeta",
   "n": "ZETA-Guard",
   "side": "left",
   "node": "zeta"
  },
  {
   "id": "vsdm",
   "n": "Token-Prüfer, etwa VSDM 2.0",
   "side": "right",
   "node": "vsdm"
  },
  {
   "id": "fed",
   "n": "TI-Föderation",
   "side": "right",
   "node": "fed"
  },
  {
   "id": "tsp",
   "n": "Zertifikatsdienste der Kassen",
   "side": "right",
   "node": "kk"
  }
 ],
 "parts": [
  {
   "id": "zugang",
   "n": "Zugang und Schnittstellenschutz",
   "sub": "ZETA-Guard, TLS, Angriffsabwehr",
   "d": "Vor dem PoPP-Dienst steht ein ZETA-Guard. Die Einrichtung registriert sich einmalig über den ZETA-Client des Primärsystems, meldet sich mit ihrer SM(C)-B an und erhält ein per DPoP gebundenes Access Token, mit dem das Primärsystem PoPP-Token anfordern darf. Der Dienst baut zu externen Partnern nur TLS-Verbindungen auf und prüft alle empfangenen Daten, bevor er sie verarbeitet.",
   "src": [
    "spec-popp",
    "eb-prodt-popp-service-1-1-0-0"
   ],
   "links": [
    "karte",
    "ext:zeta"
   ],
   "mod": "zerotrust",
   "groups": [
    {
     "g": "Schutz durch ZETA",
     "a": [
      "AF_10402",
      "A_26361",
      "A_26468"
     ]
    },
    {
     "g": "Schnittstellen härten",
     "a": [
      "A_26469",
      "A_26470"
     ]
    }
   ]
  },
  {
   "id": "karte",
   "n": "eGK-Prüfung",
   "sub": "Kartenkommandos, CV- und X.509-Prüfung",
   "d": "Der Dienst schickt Kartenkommandos (APDUs) über eine WebSocket-Verbindung an den PoPP-Client im Primärsystem, der sie an die eGK weiterleitet, beim eHealth-Kartenterminal über den Konnektor. Er prüft die Echtheit der Karte mit ihren CV-Zertifikaten (Kartenzertifikate) und ihr Authentisierungszertifikat CH.AUT gegen die TSL (Liste vertrauenswürdiger Aussteller) und per OCSP auf Sperrung, eine PIN-Eingabe gibt es nicht. Eine eGK-Hash-Datenbank, die die Zertifikatsdienste der Kassen befüllen, ordnet CV-Zertifikate den X.509-Zertifikaten zu, vor allem für die kontaktlose Nutzung.",
   "src": [
    "spec-popp",
    "eb-prodt-popp-service-1-1-0-0",
    "kpt-popp"
   ],
   "links": [
    "zugang",
    "token",
    "ext:praxis",
    "ext:egk",
    "ext:tsp"
   ],
   "groups": [
    {
     "g": "Ablauf mit der eGK",
     "a": [
      "AF_10393",
      "AF_10387",
      "A_26345"
     ]
    },
    {
     "g": "Zertifikate der Karte",
     "a": [
      "A_27130",
      "A_26499",
      "A_27046"
     ]
    }
   ]
  },
  {
   "id": "token",
   "n": "Token-Erstellung",
   "sub": "signiertes PoPP-Token (JWT)",
   "d": "Der Resource Server des Dienstes erstellt das PoPP-Token als JWT (JSON Web Token, ein signiertes Datenpaket). Es enthält Angaben zur Einrichtung aus deren Access Token und zur versicherten Person aus dem Zertifikat der eGK, etwa die Krankenversichertennummer (KVNR). Signiert wird mit dem Verfahren ES256, der Schlüssel liegt in einem HSM (Hardware-Sicherheitsmodul).",
   "src": [
    "spec-popp",
    "eb-spec-vsdm-2-1-5-0"
   ],
   "links": [
    "karte",
    "jwks",
    "vau",
    "ext:praxis"
   ],
   "groups": [
    {
     "g": "Aufbau des Tokens",
     "a": [
      "A_26432",
      "A_26431",
      "A_26433"
     ]
    },
    {
     "g": "Richtige Inhalte",
     "a": [
      "A_26961",
      "A_26962",
      "A_26508-01"
     ]
    }
   ]
  },
  {
   "id": "jwks",
   "n": "Prüfschlüssel (JWKS)",
   "sub": "Schlüssel für die Token-Prüfer",
   "d": "Damit Fachdienste ein PoPP-Token prüfen können, veröffentlicht der Dienst seine öffentlichen Prüfschlüssel als JWK-Set (Liste von Schlüsseln im JSON-Format). Das Set ist mit dem Schlüssel aus dem Entity Statement des Dienstes signiert, seiner signierten Selbstauskunft in der TI-Föderation, und wird mindestens alle 24 Stunden erneuert. Prüfer laden es regelmäßig und prüfen damit Signatur und Inhalt jedes Tokens.",
   "src": [
    "spec-popp"
   ],
   "links": [
    "token",
    "ext:fed",
    "ext:vsdm"
   ],
   "groups": [
    {
     "g": "Schlüssel veröffentlichen",
     "a": [
      "A_26434",
      "A_26533",
      "A_28529"
     ]
    },
    {
     "g": "Regeln für Prüfer",
     "a": [
      "A_26449-01",
      "A_26452"
     ]
    }
   ]
  },
  {
   "id": "vau",
   "n": "VAU und HSM",
   "sub": "geschützte Verarbeitung im Rechenzentrum",
   "d": "Der Dienst verarbeitet die Daten in einer vertrauenswürdigen Ausführungsumgebung (VAU), die von den übrigen Systemen des Anbieters abgeschottet ist. Schlüssel liegen in einem HSM und sind nur aus der VAU heraus nutzbar. Anwendungsdaten speichert der Dienst nur, wenn es ausdrücklich gefordert oder erlaubt ist.",
   "src": [
    "spec-popp",
    "eb-prodt-popp-service-1-1-0-0"
   ],
   "links": [
    "token",
    "karte"
   ],
   "groups": [
    {
     "g": "Abschottung",
     "a": [
      "A_26471",
      "A_27042",
      "A_26599"
     ]
    },
    {
     "g": "Datensparsamkeit und Sicherung",
     "a": [
      "A_26472",
      "A_27613"
     ]
    }
   ]
  }
 ],
 "open": [
  "Ob der PoPP-Dienst in Stufe 1 den im Konzept von 2024 angekündigten Prüfnachweis nach VSDM 1.0 für ePA und E-Rezept liefert, steht im lesbaren Teil von gemSpec_PoPP_Service 1.1.0 nicht.",
  "PIN: Die Spezifikation erwähnt keine PIN. Die Aussage, dass keine PIN eingegeben wird, stammt aus gemKPT_PoPP 1.0.0 (Kap. 4). Kontaktlos braucht die eGK laut Konzept die CAN (Zugangsnummer auf der Karte) für das PACE-Protokoll; Nicht geprüft: wie das in Stufe 1 am Kartenterminal gelöst ist.",
  "Nicht gelesen: der Text von A_27130, A_26499, A_26468, A_26599, A_26361, A_26345, A_27046, A_26434 und A_26508-01. Bekannt sind nur Nummer, Titel und Prüfverfahren im Produkttypsteckbrief. Dass die Tabelle mit A_26468 bis A_27613 noch zu Abschnitt 3.2.1 Produktgutachten gehört, ist aus dem lückenlosen Anschluss an Tabelle 6 abgeleitet. Eine neue Überschrift kam in diesem Textteil nicht vor.",
  "Prüfverfahren für A_26533, A_28529 und A_26449-01 nicht gefunden. Sie stehen vermutlich im Anbietertypsteckbrief gemAnbT_PoPP_Service, der nicht abgerufen wurde.",
  "gemSpec_PoPP_Service wurde als gespeicherte Kopie vom 14.12.2026 gelesen. Kapitel 5.2.1.2 (Einbinden des ZETA Guard) und 6.1.1.8 (eGK-Hash-Datenbank) waren nicht vollständig lesbar."
 ]
});
TI.ebene({
 "node": "vzd",
 "title": "Verzeichnisdienst",
 "summary": "Der Verzeichnisdienst (VZD) ist das Adressbuch der TI und ein zentraler Dienst der TI-Plattform. Er enthält Einträge zu Einrichtungen und Leistungserbringern mit ihrer Telematik-ID, der eindeutigen Kennung in der TI, mit ihren Zertifikaten und mit Fachdaten wie KIM-Adressen. Clients durchsuchen ihn mit LDAP, einem Standardprotokoll für Verzeichnisse. Das FHIR-Directory ergänzt ihn, vor allem für den TI-Messenger.",
 "src": [
  "eb-spec-vzd-1-20-0",
  "eb-spec-vzd-fhir-directory-1-7-0"
 ],
 "ext": [
  {
   "id": "clients",
   "n": "LDAP-Clients, z. B. KIM-Clientmodul",
   "side": "left",
   "node": "kon"
  },
  {
   "id": "tim",
   "n": "TI-Messenger",
   "side": "left",
   "node": "tim"
  },
  {
   "id": "vers",
   "n": "ePA-App mit TI-M Client ePA",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "kim",
   "n": "KIM-Fachdienst",
   "side": "right",
   "node": "kim"
  },
  {
   "id": "kh",
   "n": "Kartenherausgeber",
   "side": "right",
   "node": null
  }
 ],
 "parts": [
  {
   "id": "ldap",
   "n": "LDAP-Verzeichnis",
   "sub": "Suche per LDAP über TLS",
   "d": "Das LDAP-Verzeichnis hält die Basisdaten von Einrichtungen und Leistungserbringern mit ihren Zertifikaten sowie Fachdaten wie KIM-Adressen. Clients suchen darin über die Schnittstelle I_Directory_Query mit LDAP Version 3, und zwar nur über eine TLS-gesicherte Verbindung (LDAPS).",
   "src": [
    "eb-spec-vzd-1-20-0"
   ],
   "links": [
    "admin",
    "fa",
    "fhir",
    "ext:clients",
    "ext:tim"
   ],
   "groups": [
    {
     "g": "Suche für Clients",
     "a": [
      "TIP1-A_5565",
      "TIP1-A_5567",
      "TIP1-A_5552"
     ]
    },
    {
     "g": "Schutz vor Missbrauch",
     "a": [
      "TIP1-A_5549",
      "A_20331"
     ]
    }
   ]
  },
  {
   "id": "admin",
   "n": "Basisdaten-Pflege",
   "sub": "Schnittstelle für Kartenherausgeber",
   "d": "Über die Schnittstelle I_Directory_Administration legen Kartenherausgeber und von ihnen beauftragte Organisationen die Einträge mit ihren Zertifikaten an, ändern sie und löschen sie. Der VZD prüft die gespeicherten Zertifikate regelmäßig und entfernt ungültige.",
   "src": [
    "eb-spec-vzd-1-20-0"
   ],
   "links": [
    "ldap",
    "ext:kh"
   ],
   "groups": [
    {
     "g": "Aktuelle Zertifikate",
     "a": [
      "TIP1-A_5547-01",
      "A_23179"
     ]
    },
    {
     "g": "Geschützte Pflege",
     "a": [
      "TIP1-A_5546-01",
      "TIP1-A_5548-01",
      "A_18470"
     ]
    }
   ]
  },
  {
   "id": "fa",
   "n": "Fachdaten-Pflege",
   "sub": "Schnittstelle für Fachdienste",
   "d": "Über die REST-Schnittstelle I_Directory_Application_Maintenance ergänzen registrierte Fachdienste (FAD, fachanwendungsspezifische Dienste) ihre Fachdaten an bestehenden Einträgen. So trägt der KIM-Fachdienst die KIM-Adressen ein. Jeder Fachdienst darf nur die Fachdaten seines eigenen Dienstes ändern.",
   "src": [
    "eb-spec-vzd-1-20-0"
   ],
   "links": [
    "ldap",
    "ext:kim"
   ],
   "groups": [
    {
     "g": "Nur berechtigte Fachdienste",
     "a": [
      "TIP1-A_5584",
      "TIP1-A_5585"
     ]
    },
    {
     "g": "Eindeutige KIM-Adressen",
     "a": [
      "A_21826-01"
     ]
    }
   ]
  },
  {
   "id": "fhir",
   "n": "FHIR-Directory",
   "sub": "Suche und Pflege per FHIR",
   "d": "Das FHIR-Directory ist ein zweites Verzeichnis im Format FHIR (Fast Healthcare Interoperability Resources), einem Standard für Gesundheitsdaten. Es übernimmt die Basiseinträge regelmäßig aus dem LDAP-Verzeichnis. Nutzer des TI-Messengers und Versicherte suchen dort Einrichtungen und Personen, und die Inhaber ergänzen ihre Einträge, etwa um ihre TI-Messenger-Adresse.",
   "src": [
    "eb-spec-vzd-fhir-directory-1-7-0",
    "eb-spec-ti-m-pro-1-2-0"
   ],
   "links": [
    "ldap",
    "foed",
    "ext:tim",
    "ext:vers"
   ],
   "mod": "timessenger",
   "groups": [
    {
     "g": "Suchen",
     "a": [
      "AF_10036-04",
      "AF_10219-02",
      "ML-123485"
     ]
    },
    {
     "g": "Pflegen und abgleichen",
     "a": [
      "AF_10037-04",
      "ML-123874",
      "AF_10047-01"
     ]
    }
   ]
  },
  {
   "id": "foed",
   "n": "Föderationsliste",
   "sub": "Verzeichnis der TI-M-Domains",
   "d": "Die Föderationsliste im FHIR-Directory nennt die Domains aller Messenger-Services, die zum TI-Messenger gehören. TI-Messenger-Anbieter pflegen ihre Einträge über die Schnittstelle /tim-provider-services. Die Messenger-Proxys erhalten die signierte Liste und prüfen damit, ob ein anderer Server zum Verbund gehört.",
   "src": [
    "eb-spec-vzd-fhir-directory-1-7-0",
    "eb-spec-ti-m-basis-1-3-0"
   ],
   "links": [
    "fhir",
    "ext:tim"
   ],
   "mod": "timessenger",
   "groups": [
    {
     "g": "Pflege durch TI-Messenger-Anbieter",
     "a": [
      "AF_10048-02",
      "ML-123881",
      "ML-136887"
     ]
    }
   ]
  }
 ],
 "open": [
  "Ob das KIM-Clientmodul den VZD direkt oder über den LDAP-Proxy des Konnektors abfragt, steht im lesbaren Teil von gemSpec_CM_KOMLE nicht. Die Seite wird nach etwa 120.000 Zeichen abgeschnitten. Für den Nachbarn wurde deshalb der Baustein kon gewählt, weil die Kartenszene „KIM an die Kasse“ in Schritt 1 so verläuft.",
  "Kapitel 4.5 I_Directory_Administration ist im lesbaren Teil von gemSpec_VZD nur knapp beschrieben. Wie sich Kartenherausgeber dort authentisieren, ist nicht gelesen; der Steckbrief nennt nur A_18470 zur Qualität des Client Secret.",
  "Dass das LDAP-Verzeichnis auch Einträge für Personen enthält, ist nur indirekt belegt: KOM-LE-A_2022-02 nennt Verschlüsselungszertifikate von Leistungserbringern (C.HP.ENC) aus dem Verzeichnis. Das FHIR-Directory hat ausdrücklich Einträge für Personen (Practitioner).",
  "Die Merkmale ML-123485, ML-123874, ML-123881 und ML-136887 stehen nicht im Produkttypsteckbrief. Ein Prüfverfahren ist deshalb nicht angegeben."
 ]
});
TI.ebene({
 "node": "fed",
 "title": "Federation Master",
 "summary": "Der Federation Master ist der Vertrauensanker (Trust Anchor) der TI-Föderation, also die Stelle, der alle Teilnehmer vertrauen. Er veröffentlicht ein eigenes Entity Statement und stellt signierte Auskünfte über registrierte Teilnehmer aus, also über Fachdienste und sektorale IdPs. Fachdienste holen bei ihm die signierte Liste aller sektoralen IdPs. Teilnehmer kommen nur über einen organisatorischen Registrierungsprozess hinein, an dem die gematik beteiligt ist.",
 "src": [
  "eb-spec-idp-fedmaster-1-4-3"
 ],
 "ext": [
  {
   "id": "idp",
   "n": "Sektorale IdPs",
   "side": "left",
   "node": "idp"
  },
  {
   "id": "fs",
   "n": "Fachdienste, z. B. ePA-Aktensystem",
   "side": "right",
   "node": "aks"
  },
  {
   "id": "diga",
   "n": "DiGA als Fachdienst",
   "side": "right",
   "node": "diga"
  },
  {
   "id": "zeta",
   "n": "ZETA-Guard (Authorization Server)",
   "side": "right",
   "node": "zeta"
  }
 ],
 "parts": [
  {
   "id": "ec",
   "n": "Entity Configuration",
   "sub": "Eigenes Statement, Vertrauensanker",
   "d": "Unter der Adresse /.well-known/openid-federation veröffentlicht der Federation Master ein selbst signiertes Entity Statement, die Entity Configuration. Sein öffentlicher Schlüssel ist der Anker, auf den alle Teilnehmer ihre Prüfungen zurückführen. Ein Resolver hilft Teilnehmern, Vertrauensketten aufzulösen.",
   "src": [
    "eb-spec-idp-fedmaster-1-4-3"
   ],
   "links": [
    "fetch",
    "idpl",
    "zeta"
   ],
   "groups": [
    {
     "g": "Eigenes Entity Statement",
     "a": [
      "A_22607-01",
      "A_28857",
      "A_29667",
      "A_28987"
     ]
    }
   ]
  },
  {
   "id": "reg",
   "n": "Registrierung",
   "sub": "Teilnehmer aufnehmen und löschen",
   "d": "Fachdienste und sektorale IdPs werden in einem organisatorischen Prozess registriert, in den die gematik eingebunden ist. Dabei werden der Signaturschlüssel des Teilnehmers sowie erlaubte Scopes, Claims und Redirect-URIs hinterlegt. Gelöschte Teilnehmer liefert der Federation Master nicht mehr aus.",
   "src": [
    "eb-spec-idp-fedmaster-1-4-3"
   ],
   "links": [
    "fetch",
    "idpl",
    "ext:idp",
    "ext:fs"
   ],
   "groups": [
    {
     "g": "Aufnehmen und löschen",
     "a": [
      "A_22675-03",
      "A_28879",
      "A_22677-01",
      "A_23087-01"
     ]
    }
   ]
  },
  {
   "id": "fetch",
   "n": "Subordinate Statements",
   "sub": "Signierte Auskunft über Teilnehmer",
   "d": "Über den Fetch-Endpunkt fragt ein Teilnehmer ein vom Federation Master signiertes Statement über einen anderen Teilnehmer ab, das Subordinate Statement. Es enthält dessen registrierte Schlüssel. So prüft zum Beispiel der IdP, ob eine Anfrage wirklich von einem registrierten Fachdienst kommt.",
   "src": [
    "eb-spec-idp-fedmaster-1-4-3",
    "eb-spec-idp-sek-3-3-0"
   ],
   "links": [
    "ec",
    "reg",
    "ext:idp",
    "ext:fs"
   ],
   "groups": [
    {
     "g": "Auskunft über Teilnehmer",
     "a": [
      "AF_10101-02",
      "A_22949-01",
      "A_29019",
      "A_28912"
     ]
    }
   ]
  },
  {
   "id": "idpl",
   "n": "IdP-Liste",
   "sub": "Alle sektoralen IdPs",
   "d": "Der Federation Master stellt eine signierte Liste aller registrierten sektoralen IdPs bereit, mit Name, Logo und Art des Kostenträgers. Fachdienste holen sie dort, speichern sie höchstens 24 Stunden und geben sie unverändert an die Apps weiter. Die App prüft die Liste und zeigt sie an, damit die Versicherte ihre Kasse auswählen kann.",
   "src": [
    "eb-spec-idp-fedmaster-1-4-3",
    "eb-spec-idp-fd-2-2-0",
    "eb-spec-idp-frontend-2-0-0"
   ],
   "links": [
    "ec",
    "reg",
    "ext:fs",
    "ext:diga"
   ],
   "groups": [
    {
     "g": "Liste bereitstellen",
     "a": [
      "AF_10100-02",
      "A_22609-01",
      "A_22947"
     ]
    },
    {
     "g": "Liste weitergeben (Fachdienst)",
     "a": [
      "AF_10116"
     ]
    }
   ]
  },
  {
   "id": "ct",
   "n": "Zertifikatsüberwachung",
   "sub": "Certificate Transparency für IdPs",
   "d": "Der Federation Master prüft täglich in den öffentlichen Protokollen der Zertifizierungsstellen (Certificate Transparency), welche TLS-Zertifikate für die VAU-Domänen der IdPs ausgestellt wurden. Dafür übergeben die IdPs ihre TLS-Schlüssel in einem festgelegten Prozess. Abweichungen meldet er als Sicherheitsvorfall.",
   "src": [
    "eb-spec-idp-fedmaster-1-4-3"
   ],
   "links": [
    "reg",
    "ext:idp"
   ],
   "groups": [
    {
     "g": "TLS-Zertifikate überwachen",
     "a": [
      "AF_10110",
      "A_22945",
      "A_22968"
     ]
    }
   ]
  },
  {
   "id": "zeta",
   "n": "ZETA-Intermediate",
   "sub": "Trust Marks für ZETA-Guards",
   "d": "Für Zero Trust (ZETA) gibt es in der TI-Föderation einen eigenen Intermediate, eine Zwischenstelle zwischen dem Federation Master und den Teilnehmern. Dort werden nur Authorization Server von ZETA registriert. Jeder erhält eine Trust Mark zeta_guard, einen signierten Nachweis seiner Registrierung, der höchstens 30 Tage gilt.",
   "src": [
    "eb-spec-idp-fedmaster-1-4-3"
   ],
   "links": [
    "ec",
    "fetch",
    "ext:zeta"
   ],
   "mod": "zerotrust",
   "groups": [
    {
     "g": "Registrierung und Trust Marks",
     "a": [
      "A_28986",
      "A_28985",
      "A_30006",
      "A_30007"
     ]
    }
   ]
  }
 ],
 "open": [
  "A_22675-03, A_22677-01, A_28879, A_29667, A_22945, A_22968 und A_28986 stehen nicht im Produkttypsteckbrief PTV 2.0.0-0. Titel und Inhalt stammen nur aus der Spezifikation (PDF V1.4.3), ein Prüfverfahren ist deshalb nicht angegeben.",
  "Nicht belegt: wer den Federation Master betreibt. Die Nutzungsbedingungen auf dem Fachportal waren wegen des erschöpften Abrufbudgets nicht abrufbar."
 ]
});
TI.ebene({
 "node": "idp",
 "title": "Sektoraler IdP",
 "summary": "Der sektorale Identity Provider (IdP) ist der Anmeldedienst, über den eine Krankenkasse ihren Versicherten die GesundheitsID bereitstellt. Als Teilnehmer der TI-Föderation bestätigt er Fachdiensten wie dem ePA-Aktensystem, wer sich angemeldet hat, nach den Standards OAuth 2.0 und OpenID Federation. Der Fachdienst startet die Anmeldung mit einem Pushed Authorization Request (PAR), die Versicherte authentisiert sich im Authenticator-Modul auf ihrem Gerät, und der Fachdienst tauscht danach einen Autorisierungscode gegen ein verschlüsseltes ID-Token. Die Verarbeitung läuft in einer vertrauenswürdigen Ausführungsumgebung (VAU), private Schlüssel liegen in einem Hardware-Sicherheitsmodul (HSM).",
 "src": [
  "eb-spec-idp-sek-3-3-0",
  "eb-spec-epa-fdv-3-0-0"
 ],
 "ext": [
  {
   "id": "app",
   "n": "Versicherten-App mit Authenticator-Modul",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst (E-Rezept-App mit GesundheitsID)",
   "side": "left",
   "node": "idpd"
  },
  {
   "id": "fs",
   "n": "Fachdienst, z. B. ePA-Aktensystem",
   "side": "right",
   "node": "aks"
  },
  {
   "id": "diga",
   "n": "DiGA als Fachdienst",
   "side": "right",
   "node": "diga"
  },
  {
   "id": "fed",
   "n": "Federation Master",
   "side": "right",
   "node": "fed"
  }
 ],
 "parts": [
  {
   "id": "foed",
   "n": "Föderationsanbindung",
   "sub": "Entity Statement und Vertrauenskette",
   "d": "Der IdP veröffentlicht ein selbst signiertes Entity Statement. Das ist eine Selbstauskunft nach OpenID Federation mit seinen Endpunkten und öffentlichen Schlüsseln. Er stellt es täglich neu aus, prüft die Statements der Fachdienste über die Vertrauenskette bis zum Federation Master und registriert einen unbekannten Fachdienst mit gültigem Statement automatisch.",
   "src": [
    "eb-spec-idp-sek-3-3-0",
    "eb-spec-idp-fedmaster-1-4-3"
   ],
   "links": [
    "par",
    "token",
    "ext:fed"
   ],
   "groups": [
    {
     "g": "Entity Statement",
     "a": [
      "A_22643-02",
      "A_22711",
      "A_23010",
      "A_23337-01"
     ]
    },
    {
     "g": "Vertrauen zu Fachdiensten",
     "a": [
      "A_28848",
      "A_22650-01"
     ]
    }
   ]
  },
  {
   "id": "par",
   "n": "PAR-Endpunkt",
   "sub": "Anmeldeanfrage des Fachdienstes",
   "d": "Bei einem Pushed Authorization Request (PAR) schickt der Fachdienst die Daten der Anmeldung direkt an den IdP und nicht über die App. Der IdP prüft dabei das TLS-Clientzertifikat des Fachdienstes gegen dessen Entity Statement, beide Seiten weisen sich also gegenseitig aus (mTLS). Als Antwort gibt er eine kurzlebige Request-URI zurück, mit der die App das Authenticator-Modul aufruft.",
   "src": [
    "eb-spec-idp-sek-3-3-0",
    "eb-spec-idp-fd-2-2-0",
    "eb-spec-idp-frontend-2-0-0"
   ],
   "links": [
    "foed",
    "authn",
    "ext:fs",
    "ext:diga"
   ],
   "groups": [
    {
     "g": "Anfrage annehmen und prüfen",
     "a": [
      "A_22651",
      "A_22966-02",
      "A_22991",
      "A_22993",
      "A_22649"
     ]
    }
   ]
  },
  {
   "id": "authn",
   "n": "Authentisierung",
   "sub": "Authorization-Endpunkt, Anmeldemittel",
   "d": "Am Authorization-Endpunkt meldet sich die Versicherte über das Authenticator-Modul des IdP an. Es läuft auf ihrem Gerät, in der ePA-App der Kasse oder in einer separaten Authenticator-App. Der IdP muss die eGK mit PIN, die Online-Ausweisfunktion und die EUDI-Wallet anbieten, und die Versicherte darf festlegen, welche Verfahren für TI-Anwendungen erlaubt sind.",
   "src": [
    "eb-spec-idp-sek-3-3-0",
    "eb-spec-epa-fdv-3-0-0",
    "eb-prodt-epa-fdv-1-0-0"
   ],
   "links": [
    "par",
    "token",
    "geraet",
    "ext:app",
    "ext:idpd"
   ],
   "groups": [
    {
     "g": "Authorization-Endpunkt",
     "a": [
      "A_22312-02",
      "A_22308-01"
     ]
    },
    {
     "g": "Anmeldemittel der Versicherten",
     "a": [
      "A_22712",
      "A_22713",
      "A_28990",
      "A_23623"
     ]
    }
   ]
  },
  {
   "id": "geraet",
   "n": "Gerätebindung",
   "sub": "Smartphone als Anmeldemittel",
   "d": "Die Versicherte kann ihr Smartphone an ihre Identität binden und sich danach ohne Karte anmelden. Die Bindung entsteht nur nach einer Identifizierung oder Anmeldung auf dem Vertrauensniveau hoch und wird auf dem Gerät kryptographisch nachgewiesen. Senkt das Entsperren per Biometrie das Vertrauensniveau, ist eine Einwilligung der Versicherten nötig.",
   "src": [
    "eb-spec-idp-sek-3-3-0",
    "eb-prodt-idp-sek-1-0-0"
   ],
   "links": [
    "authn",
    "ext:app"
   ],
   "groups": [
    {
     "g": "Gerät binden",
     "a": [
      "A_22750-02",
      "A_23699",
      "A_25138-01"
     ]
    },
    {
     "g": "Biometrie und Missbrauchsschutz",
     "a": [
      "A_23701-02",
      "A_26591",
      "A_23389-01"
     ]
    }
   ]
  },
  {
   "id": "token",
   "n": "Token-Endpunkt",
   "sub": "Code gegen ID-Token tauschen",
   "d": "Am Token-Endpunkt tauscht der Fachdienst den Autorisierungscode gegen das ID-Token, eine signierte Bestätigung der Identität. Der IdP prüft dabei erneut das TLS-Clientzertifikat und den CODE_VERIFIER aus PKCE, einem Verfahren, bei dem nur der Absender der ursprünglichen Anfrage den Code einlösen kann. Das ID-Token ist nur für den Fachdienst lesbar und enthält ein Pseudonym, das sich zwischen Fachdiensten unterscheidet.",
   "src": [
    "eb-spec-idp-sek-3-3-0"
   ],
   "links": [
    "authn",
    "foed",
    "ext:fs",
    "ext:diga"
   ],
   "groups": [
    {
     "g": "Code einlösen",
     "a": [
      "A_22653",
      "A_22654",
      "A_22321",
      "A_23007"
     ]
    },
    {
     "g": "ID-Token",
     "a": [
      "A_22706-02",
      "A_23193-01",
      "A_23197-01"
     ]
    }
   ]
  },
  {
   "id": "vau",
   "n": "VAU und HSM",
   "sub": "Schutz vor Profilbildung",
   "d": "Die Anmeldungen verarbeitet der IdP in einer vertrauenswürdigen Ausführungsumgebung (VAU), auf die weder Dritte noch der Betreiber zugreifen können. So bleibt auch dem Betreiber verborgen, welche Versicherte sich bei welchem Fachdienst anmeldet. Private Schlüssel für Token, Entity Statement und TLS werden in einem Hardware-Sicherheitsmodul (HSM) erzeugt und angewendet.",
   "src": [
    "eb-spec-idp-sek-3-3-0"
   ],
   "links": [
    "par",
    "authn",
    "token"
   ],
   "groups": [
    {
     "g": "Vertrauenswürdige Ausführungsumgebung",
     "a": [
      "A_22864",
      "A_23018",
      "A_22849",
      "A_22840"
     ]
    },
    {
     "g": "Schlüssel im HSM",
     "a": [
      "A_22868"
     ]
    }
   ]
  }
 ],
 "open": [
  "A_22750-02 (Gerätebindung) ist laut Titel bis 02.01.2027 befristet. Nicht geprüft: welche Regel danach gilt.",
  "Kapitel 5 von gemSpec_IDP_Sek (Authenticator-Modul) lag hinter der Abrufgrenze von 120.000 Zeichen. A_22308-01, A_23389-01 und A_25138-01 sind nur mit Titel und Prüfverfahren aus dem Steckbrief aufgenommen, ohne eigene Erklärung.",
  "A_22993 steht in gemSpec_IDP_Sek 3.3.0. Im Steckbrief wurde die Zeile nicht sicher gefunden, deshalb fehlt das Prüfverfahren.",
  "Im PDF des Steckbriefs fehlen durch Zeilenumbrüche Bindestriche (gematikehealth, TokenEndpunkt). Für A_22750-02, A_25138-01 und A_22654 ist die Schreibweise aus der Spezifikation übernommen (gematik-ehealth-loa-..., Token-Endpunkt)."
 ]
});
TI.ebene({
 "node": "zeta",
 "title": "ZETA-Guard",
 "summary": "Der ZETA-Guard schützt einen Dienst der TI 2.0 nach dem Zero-Trust-Prinzip: Ein Zugriff gilt nicht als vertrauenswürdig, nur weil er aus einem bestimmten Netz kommt. Er besteht aus einem Policy Enforcement Point (PEP, setzt Entscheidungen durch), einem Policy Decision Point (PDP, trifft Entscheidungen) mit Autorisierungsserver und Policy Engine sowie Betriebsteilen wie Telemetrie und HSM-Proxy. Jeder TI-2.0-Dienst hat einen eigenen Guard, den der Anbieter des Dienstes betreibt. Gegenstück im Primärsystem oder in einer App ist der ZETA-Client.",
 "src": [
  "spec-zeta"
 ],
 "ext": [
  {
   "id": "praxis",
   "n": "Primärsystem",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "vers",
   "n": "Versicherten-App (nicht in Stufe 1)",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "vsdm",
   "n": "VSDM-2-Fachdienst",
   "side": "right",
   "node": "vsdm"
  },
  {
   "id": "popp",
   "n": "PoPP-Dienst",
   "side": "right",
   "node": "popp"
  },
  {
   "id": "idp",
   "n": "Sektoraler IdP",
   "side": "right",
   "node": "idp"
  }
 ],
 "parts": [
  {
   "id": "client",
   "n": "ZETA-Client",
   "sub": "im Primärsystem oder in der App",
   "d": "Der ZETA-Client ist ein Baustein im Primärsystem oder in einer App. Er findet den Guard über Service Discovery (Abruf von Konfigurationsdokumenten unter /.well-known), registriert das Gerät mit eigenen Schlüsseln und holt Access Token. Jede Anfrage schickt er mit Token und DPoP-Nachweis, einer Signatur, die belegt, dass er den passenden Schlüssel besitzt.",
   "src": [
    "spec-zeta"
   ],
   "links": [
    "pdp",
    "pep",
    "ext:praxis",
    "ext:vers"
   ],
   "groups": [
    {
     "g": "Guard finden und Gerät registrieren",
     "a": [
      "A_28426",
      "A_25432-01",
      "A_25434"
     ]
    },
    {
     "g": "Token holen und nutzen",
     "a": [
      "A_25338-01",
      "A_25767",
      "A_25782"
     ]
    }
   ]
  },
  {
   "id": "pep",
   "n": "PEP HTTP-Proxy",
   "sub": "prüft jede Anfrage",
   "d": "Der PEP (Policy Enforcement Point) ist ein HTTP-Proxy direkt vor dem Fachdienst. Er leitet eine Anfrage nur weiter, wenn Access Token und DPoP-Nachweis gültig sind und, wo der Dienst es verlangt, auch ein PoPP-Token. Geprüfte Angaben, etwa den Inhalt des PoPP-Tokens, gibt er dem Fachdienst in eigenen HTTP-Headern mit.",
   "src": [
    "spec-zeta",
    "eb-spec-vsdm-2-1-5-0"
   ],
   "links": [
    "client",
    "pdp",
    "ext:vsdm",
    "ext:popp"
   ],
   "groups": [
    {
     "g": "Token jeder Anfrage prüfen",
     "a": [
      "A_27802-02",
      "A_28963"
     ]
    },
    {
     "g": "PoPP-Token prüfen",
     "a": [
      "A_26477",
      "A_26450",
      "A_26534",
      "A_26493-01"
     ]
    },
    {
     "g": "An den Fachdienst weiterleiten",
     "a": [
      "A_25669-01",
      "A_27266"
     ]
    }
   ]
  },
  {
   "id": "pdp",
   "n": "PDP Autorisierungsserver",
   "sub": "Registrierung, Anmeldung, Token",
   "d": "Der Autorisierungsserver ist Teil des PDP (Policy Decision Point). Er registriert Clients und prüft ihre Attestierung, nimmt die Anmeldung der Einrichtung mit einem durch die SM(C)-B signierten Token per OAuth Token Exchange entgegen und stellt Access Token und Refresh Token aus. Für Versicherte ist die Anmeldung über einen sektoralen Identity Provider vorgesehen.",
   "src": [
    "spec-zeta",
    "eb-vz-afo-zeta-guard-1-3-0-0"
   ],
   "links": [
    "client",
    "pep",
    "policy",
    "ext:idp"
   ],
   "groups": [
    {
     "g": "Clients registrieren",
     "a": [
      "A_25644-01",
      "A_25650"
     ]
    },
    {
     "g": "Anmeldung",
     "a": [
      "A_25645-01",
      "A_25657"
     ]
    },
    {
     "g": "Token ausstellen",
     "a": [
      "A_26944",
      "A_25663",
      "A_28527",
      "A_25662"
     ]
    }
   ]
  },
  {
   "id": "policy",
   "n": "Policy Engine (OPA)",
   "sub": "wertet Zugriffsregeln aus",
   "d": "Die Policy Engine ist der zweite Teil des PDP. Sie erhält vom Autorisierungsserver Daten zu Sitzung, Client und Anmeldung, wertet die Zugriffsregeln (Policies) aus und meldet ihre Entscheidung zurück. Eingesetzt wird Open Policy Agent (OPA), eine quelloffene Software zur Auswertung solcher Regeln.",
   "src": [
    "spec-zeta"
   ],
   "links": [
    "pdp"
   ],
   "groups": [
    {
     "g": "Entscheidungen treffen",
     "a": [
      "A_27401",
      "A_25739-02",
      "A_25407"
     ]
    }
   ]
  },
  {
   "id": "betrieb",
   "n": "Telemetrie und Schutz",
   "sub": "Monitoring, IP-Bindung, mTLS",
   "d": "Zum Guard gehören Betriebsteile: Der Telemetriedaten-Service sammelt sicherheitsrelevante Ereignisse, Logs und Messwerte nach dem Standard OpenTelemetry, der HSM-Proxy verbindet die Komponenten mit dem Hardware-Sicherheitsmodul (HSM) des Anbieters. Übergreifende Regeln verlangen geschützte interne Verbindungen und binden in Stufe 1 das Access Token an die IP-Adresse des Clients.",
   "src": [
    "spec-zeta"
   ],
   "links": [
    "pep",
    "pdp"
   ],
   "groups": [
    {
     "g": "Token an die IP-Adresse binden",
     "a": [
      "A_28827",
      "A_28803",
      "A_28828"
     ]
    },
    {
     "g": "Interne Kommunikation schützen",
     "a": [
      "A_26517-01",
      "A_28781"
     ]
    },
    {
     "g": "Telemetrie",
     "a": [
      "A_27264",
      "A_27260"
     ]
    }
   ]
  }
 ],
 "open": [
  "Die AFO-Texte zu PEP, PDP, Policy Engine und Telemetrie stehen in gemSpec_ZETA 1.3.2 ab Kapitel 5.9. Sie waren wegen der Längenbegrenzung des Abrufs (120.000 Zeichen) weder als HTML noch als PDF oder XML lesbar. Nummern und Titel stammen deshalb aus gemVZ_Afo_ZETA_Guard; ein 'what' fehlt bei diesen AFOs.",
  "Der Text von A_26477 und A_27266 ist in gemSpec_ZETA 1.0.0 gelesen (Nummer und Titel sind in 1.3.2 gleich). Nicht geprüft: ob sich der Wortlaut seither geändert hat.",
  "Abschnitt 3.3.3 Sicherheitsgutachten von gemVZ_Afo_ZETA_Guard war nicht lesbar. A_28827, A_28803, A_28828, A_26517-01, A_28781 und A_25407 stehen nicht in den lesbaren Abschnitten 3.1.1 bis 3.3.2, ihr Prüfverfahren ist offen. AFOs aus 3.1.1 können zusätzlich in 3.3.3 stehen.",
  "Ob stationäre Primärsysteme in Stufe 1 ihren Zustand schon per TPM-Attestierung belegen müssen, ist offen. Belegt sind: Registrierung mit Attestierung (A_25432-01), Client-Schlüssel in Hardware wie TPM, Secure Enclave oder TEE (Schlüsseltabelle in gemSpec_ZETA) und in Stufe 1 eine vereinfachte Prüfung mit IP-Bindung und Impossible-Travel-Prüfung, weil dort nur Einrichtungen mit stationärem Endgerät vorgesehen sind. Der Abschnitt 'Pfad A: Token-Austausch mit Attestierung' war nicht lesbar.",
  "Eine Reihenfolge, nach der ZETA zuerst vor VSDM 2.0 und PoPP und später vor ePA und E-Rezept kommt, steht in den gelesenen Teilen nicht.",
  "gemVZ_Afo_ZETA_Guard wurde als gespeicherte Kopie vom 10.11.2026 gelesen (Release ZETA_26_1-2)."
 ]
});
TI.ebene({
 "node": "aks",
 "title": "ePA-Aktensystem",
 "summary": "Das ePA-Aktensystem speichert die elektronischen Patientenakten (ePA) der Versicherten und stellt dafür mehrere Dienste bereit, etwa für Anmeldung, Befugnisse, Widersprüche, Dokumente, die Medikationsliste und die Protokollierung. Clients erreichen diese Dienste über einen eigenen verschlüsselten Kanal, der erst in der vertrauenswürdigen Ausführungsumgebung (VAU) endet, einem besonders geschützten Verarbeitungsbereich. Schlüssel liegen in einem Hardware-Sicherheitsmodul (HSM). Grundlage ist die aktuelle Spezifikation in Version 2.0.0 vom 08.12.2026 aus dem Release ePA_27.",
 "src": [
  "eb-spec-aktensystem-epafueralle-2-0-0",
  "eb-prodt-aktensystem-epa-4-0-0-0",
  "eb-spec-krypt-2-52-0",
  "eb-release-epa-27"
 ],
 "ext": [
  {
   "id": "ps",
   "n": "Praxis (Primärsystem)",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "app",
   "n": "ePA-App",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "erp",
   "n": "E-Rezept-Fachdienst",
   "side": "left",
   "node": "erp"
  },
  {
   "id": "diga",
   "n": "DiGA (stellt Dokumente ein)",
   "side": "left",
   "node": "diga"
  },
  {
   "id": "idp",
   "n": "Sektoraler IdP",
   "side": "right",
   "node": "idp"
  },
  {
   "id": "fed",
   "n": "Federation Master",
   "side": "right",
   "node": "fed"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst (Einrichtungen)",
   "side": "right",
   "node": "idpd"
  },
  {
   "id": "kk",
   "n": "Krankenkasse",
   "side": "right",
   "node": "kk"
  }
 ],
 "parts": [
  {
   "id": "vau",
   "n": "Vertrauenswürdige Ausführungsumgebung (VAU)",
   "sub": "Geschützter Kanal und VAU-HSM",
   "d": "In der VAU laufen die Dienste des Aktensystems in einem besonders geschützten Bereich. Clients bauen mit dem VAU-Protokoll einen eigenen verschlüsselten Kanal bis in die VAU auf. Schlüssel liegen im VAU-HSM, und Protokolle des Betreibers dürfen weder medizinische Informationen noch Schlüsselmaterial aus der VAU enthalten.",
   "src": [
    "eb-spec-aktensystem-epafueralle-2-0-0",
    "eb-spec-krypt-2-52-0",
    "eb-prodt-aktensystem-epa-4-0-0-0",
    "eb-spec-aktensystem-epafueralle-1-5-0"
   ],
   "links": [
    "auth",
    "bef",
    "konto",
    "med",
    "audit",
    "ext:ps",
    "ext:app",
    "ext:erp",
    "ext:diga"
   ],
   "groups": [
    {
     "g": "Geschützter Kanal",
     "a": [
      "A_15547-01",
      "A_26109"
     ]
    },
    {
     "g": "Schlüssel im VAU-HSM",
     "a": [
      "A_24611-10",
      "A_24667",
      "A_26303",
      "A_25281"
     ]
    },
    {
     "g": "Betreiberprotokolle ohne sensible Daten",
     "a": [
      "A_24695",
      "A_24719"
     ]
    }
   ]
  },
  {
   "id": "auth",
   "n": "Anmeldung und User Session",
   "sub": "Authorization Service, Access Gateway",
   "d": "Versicherte melden sich in der ePA-App mit ihrer GesundheitsID beim sektoralen Identity Provider (IdP) an. Das Aktensystem tritt dabei als Fachdienst der Identitätsföderation auf und schickt einen Pushed Authorization Request (PAR), also eine vorab direkt übermittelte Anmeldeanfrage, an den IdP. Einrichtungen weisen sich mit ihrer Institutionskarte SMC-B über den zentralen IDP-Dienst aus, ebenso das Backend einer DiGA, danach gilt eine User Session, also eine Sitzung, die nach 20 Minuten ohne Aktivität endet.",
   "src": [
    "eb-spec-aktensystem-epafueralle-2-0-0",
    "eb-spec-idp-fd-2-2-0",
    "eb-ilf-ps-epa-4-0-0",
    "eb-prodt-aktensystem-epa-4-0-0-0"
   ],
   "links": [
    "vau",
    "bef",
    "ext:app",
    "ext:ps",
    "ext:idp",
    "ext:fed",
    "ext:idpd"
   ],
   "groups": [
    {
     "g": "Zugang für Versicherte",
     "a": [
      "A_24992",
      "A_24993",
      "AF_10117"
     ]
    },
    {
     "g": "Schutz der Sitzung",
     "a": [
      "A_25006",
      "A_17080",
      "A_24640",
      "A_25231"
     ]
    }
   ]
  },
  {
   "id": "bef",
   "n": "Befugnisverwaltung",
   "sub": "Entitlement Management, Befugnisprüfung",
   "d": "Für den Zugriff auf eine Akte braucht eine Einrichtung eine Befugnis, für die das Primärsystem einen Nachweis des Behandlungskontexts vorlegt: eine Prüfziffer aus dem Versichertenstammdatenmanagement (VSDM) oder ein PoPP-Token, also einen signierten Nachweis über den Kontakt mit der versicherten Person. Das Befugnisverifikations-Modul prüft unter anderem ID-Tokens und in der ePA-App erteilte Befugnisse. Eine Befugnis gilt standardmäßig 90 Tage, für Apotheken, den öffentlichen Gesundheitsdienst und die Arbeitsmedizin 3 Tage.",
   "src": [
    "eb-ilf-ps-epa-4-0-0",
    "eb-spec-aktensystem-epafueralle-1-5-0",
    "eb-prodt-aktensystem-epa-4-0-0-0"
   ],
   "links": [
    "vau",
    "auth",
    "ext:ps",
    "ext:app"
   ],
   "groups": [
    {
     "g": "Prüfung der Nachweise",
     "a": [
      "A_24573-07",
      "A_24690-01",
      "A_24691"
     ]
    },
    {
     "g": "Geschützte Ausführung",
     "a": [
      "A_24574",
      "A_24712-01",
      "A_24647",
      "A_24644"
     ]
    }
   ]
  },
  {
   "id": "konto",
   "n": "Aktenkonto und Widerspruch",
   "sub": "Account Management, Information Service",
   "d": "Ein Aktenkonto legt die Krankenkasse als Kostenträger und Anbieterin der ePA über das Account Management an. Widerspricht die Person der ePA, wird der Widerspruch im Konto hinterlegt und eine bestehende Akte gelöscht, nach einer Rücknahme wird wieder eine Akte angelegt. Über den Information Service finden Clients wie der E-Rezept-Fachdienst heraus, ob ein Aktensystem die Akte zu einer Krankenversichertennummer (KVNR) führt.",
   "src": [
    "eb-spec-aktensystem-epafueralle-2-0-0",
    "eb-f-erp-epa-1-2-1",
    "eb-prodt-aktensystem-epa-4-0-0-0"
   ],
   "links": [
    "vau",
    "ext:kk",
    "ext:erp"
   ],
   "groups": [
    {
     "g": "Aktenkonto anlegen und löschen",
     "a": [
      "A_30373",
      "A_30390",
      "A_30403"
     ]
    },
    {
     "g": "Widerspruch gegen die ePA",
     "a": [
      "A_30357",
      "A_30358",
      "A_30374"
     ]
    },
    {
     "g": "Aktenlokalisierung",
     "a": [
      "A_24344"
     ]
    }
   ]
  },
  {
   "id": "med",
   "n": "Dokumente und Medikationsliste",
   "sub": "XDS Document Service, Medication Service",
   "d": "Die Medical Services verwalten die Inhalte der Akte. Der XDS Document Service speichert Dokumente nach dem Standard XDS für den Austausch medizinischer Dokumente, der Medication Service führt die elektronische Medikationsliste (eML) und den elektronischen Medikationsplan (eMP). Verordnungs- und Dispensierdaten stellt der E-Rezept-Fachdienst ein, außer die versicherte Person hat widersprochen.",
   "src": [
    "eb-spec-aktensystem-epafueralle-2-0-0",
    "eb-ig-epa-medication-1-3-2",
    "eb-prodt-aktensystem-epa-4-0-0-0",
    "spec-fd-erp"
   ],
   "links": [
    "vau",
    "audit",
    "ext:erp",
    "ext:diga"
   ],
   "groups": [
    {
     "g": "Aufruf im VAU-Kanal",
     "a": [
      "A_24816-01",
      "IG-MED17488MTF"
     ]
    },
    {
     "g": "Daten aus dem E-Rezept",
     "a": [
      "IG-MED00206H71-02",
      "IG-EPA14427UWQ"
     ]
    }
   ]
  },
  {
   "id": "audit",
   "n": "Protokollierung",
   "sub": "Audit Event Service",
   "d": "Der Audit Event Service protokolliert die Operationen auf einer Akte. Versicherte können ihre Protokolle abrufen, das Aktensystem signiert die Protokolllisten mit einer eigenen Signaturidentität.",
   "src": [
    "eb-spec-aktensystem-epafueralle-2-0-0",
    "eb-prodt-aktensystem-epa-4-0-0-0"
   ],
   "links": [
    "vau",
    "med",
    "ext:app"
   ],
   "groups": [
    {
     "g": "Protokolle erstellen",
     "a": [
      "A_24580",
      "IG-EPA61251A03",
      "A_24909"
     ]
    },
    {
     "g": "Protokolle signiert ausgeben",
     "a": [
      "A_21106",
      "IG-EPA95505YF8"
     ]
    }
   ]
  }
 ],
 "open": [
  "Kapitel 3.2 bis 3.22 der Spezifikation 2.0.0 (VAU, Befugnisverifikation, Consent Decision Management, Entitlement Management, Medical Services, Audit Event Service, Information Service, Authorization Service) lagen hinter der Lesegrenze von 120.000 Zeichen des Abrufwerkzeugs. Nummern, Titel und Prüfverfahren stammen deshalb aus dem Produkttypsteckbrief PTV 4.0.0-0. Die Texte von A_24574, A_24712-01, A_26303, A_24667, A_25281 und A_26109 sind in Version 1.5.0 gelesen, wo die Kennung mit Suffix gleich ist.",
  "Für die Teile med und audit ist nur je ein AFO-Text gelesen. Die Texte der IG-Anforderungen (IG-MED..., IG-EPA...) wurden nicht gefunden. gemIG_ePA_Medication 1.4.0 war unter der erwarteten Adresse nicht abrufbar, die Beschreibung des Medication Service stützt sich auf Version 1.3.2.",
  "Prüfverfahren für A_30357, A_30358, A_30373, A_30374, A_30390 und A_30403 nicht ermittelt. Im sichtbaren Teil des Produkttypsteckbriefs stehen sie nicht, die Anbieter-AFOs stehen vermutlich im Anbietertypsteckbrief gemAnbT_Aktensystem_ePA.",
  "Kartenszene „Zero Trust“, Schritt 4 (Zielbild: ePA und E-Rezept folgen): Für diesen Plan wurde kein Beleg gefunden. Belegt ist nur, dass die aktuellen Steckbriefe (ePA_27 und E-Rezept_1_6_8) gemSpec_ZETA nicht in ihrer Dokumentenliste führen.",
  "Kartenszene „App-Login mit GesundheitsID“, Schritt 3: gemSpec_IDP_FD verlangt den Pushed Authorization Request (AF_10117) und die Veröffentlichung von TLS-Client-Schlüsseln für sektorale IdPs (A_23183). Dass der PAR selbst per mTLS läuft, steht im gelesenen Teil nicht ausdrücklich. Die übrigen Schritte der Szene passen zu gemSpec_IDP_FD.",
  "Dass Einrichtungen sich mit der SMC-B über den IDP-Dienst anmelden, stammt aus gemILF_PS_ePA 4.0.0 (A_24882-01, A_20665-02, A_24766). Die Anforderungen an die Anmeldung zeigt die Innenansicht IDP-Dienst. A_24882-01 ist nicht aufgeführt, weil ihr Titel nicht geprüft ist."
 ]
});
TI.ebene({
 "node": "erp",
 "title": "E-Rezept-Fachdienst",
 "summary": "Der E-Rezept-Fachdienst ist der zentrale Dienst der TI für elektronische Verordnungen. Jedes E-Rezept führt er als Task, also als Vorgang mit Status, den Praxis, Apotheke, Versicherte und bei DiGA-Verordnungen die Krankenkasse über eine FHIR-Schnittstelle bearbeiten. FHIR ist ein Datenstandard für das Gesundheitswesen. Der Dienst prüft die qualifizierte elektronische Signatur (QES) der Verordnung, signiert Quittungen und arbeitet in einer vertrauenswürdigen Ausführungsumgebung (VAU).",
 "src": [
  "spec-fd-erp",
  "eb-prodt-erp-fd-1-10-0-0",
  "eb-api-erp-docs-erp-bereitstellen-adoc",
  "eb-api-erp-docs-erp-abrufen-adoc",
  "eb-f-erp-diga-1-0-0"
 ],
 "ext": [
  {
   "id": "pvs",
   "n": "Praxis (Primärsystem)",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "avs",
   "n": "Apotheke (AVS)",
   "side": "left",
   "node": "apo"
  },
  {
   "id": "kk",
   "n": "Krankenkasse (DiGA)",
   "side": "left",
   "node": "kk"
  },
  {
   "id": "app",
   "n": "E-Rezept-App",
   "side": "right",
   "node": "vers"
  },
  {
   "id": "aks",
   "n": "ePA-Aktensystem",
   "side": "right",
   "node": "aks"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst",
   "side": "right",
   "node": "idpd"
  }
 ],
 "parts": [
  {
   "id": "vau",
   "n": "VAU und HSM",
   "sub": "Geschützte Verarbeitung, Schlüssel",
   "d": "Alle fachlichen Operationen laufen in einer vertrauenswürdigen Ausführungsumgebung (VAU). Clients verbinden sich über einen Eingangspunkt, der TLS beendet und die Anfragen an den zuständigen Verarbeitungskontext weiterreicht. Private Schlüssel liegen in einem Hardware-Sicherheitsmodul (HSM), und auch die HMAC-Schlüssel des VSDM für die Prüfziffer werden in die VAU eingebracht.",
   "src": [
    "spec-fd-erp",
    "eb-prodt-erp-fd-1-10-0-0"
   ],
   "links": [
    "task",
    "sig",
    "com",
    "prot",
    "epa",
    "ext:pvs",
    "ext:avs",
    "ext:kk",
    "ext:app"
   ],
   "groups": [
    {
     "g": "Verarbeitung in der VAU",
     "a": [
      "A_19683",
      "A_19720",
      "A_19724"
     ]
    },
    {
     "g": "Schlüssel im HSM",
     "a": [
      "A_19711-01",
      "A_19713"
     ]
    },
    {
     "g": "Schlüssel für die VSDM-Prüfziffer",
     "a": [
      "A_23492",
      "A_23493"
     ]
    }
   ]
  },
  {
   "id": "task",
   "n": "Task-Workflow",
   "sub": "Anlegen, aktivieren, annehmen, schließen",
   "d": "Die Praxis legt einen Task an, erhält so die Rezept-ID und aktiviert den Task mit der signierten Verordnung. Die Apotheke nimmt den Task mit Task-ID und AccessCode an und erhält ein zusätzliches Geheimnis (Secret). Mit dem Secret schließt sie den Task ab und übermittelt die Abgabedaten.",
   "src": [
    "eb-api-erp-docs-erp-bereitstellen-adoc",
    "eb-api-erp-docs-erp-abrufen-adoc",
    "eb-prodt-erp-fd-1-10-0-0",
    "spec-fd-erp"
   ],
   "links": [
    "vau",
    "sig",
    "com",
    "epa",
    "ext:pvs",
    "ext:avs",
    "ext:idpd"
   ],
   "groups": [
    {
     "g": "Anlegen und Rollen",
     "a": [
      "A_19019-01",
      "A_19390-01"
     ]
    },
    {
     "g": "Annehmen",
     "a": [
      "A_19167-04",
      "A_19168-01"
     ]
    },
    {
     "g": "Abschließen",
     "a": [
      "A_19231-02",
      "A_19248-05"
     ]
    }
   ]
  },
  {
   "id": "sig",
   "n": "Signaturen und Quittung",
   "sub": "QES prüfen, Quittung signieren",
   "d": "Beim Aktivieren prüft der Fachdienst die qualifizierte elektronische Signatur (QES) der Ärztin oder des Arztes und erzeugt bei Gültigkeit eine eigene Serversignatur. Ist eine QES ungültig, antwortet er absichtlich verzögert, um Fälschungsversuche zu bremsen. Beim Abschließen erzeugt er eine signierte Quittung, die die Apotheke etwa für die Abrechnung nutzt.",
   "src": [
    "eb-api-erp-docs-erp-bereitstellen-adoc",
    "eb-api-erp-docs-erp-abrufen-adoc",
    "spec-fd-erp",
    "eb-prodt-erp-fd-1-10-0-0"
   ],
   "links": [
    "task",
    "vau",
    "ext:pvs",
    "ext:avs"
   ],
   "groups": [
    {
     "g": "QES der Verordnung",
     "a": [
      "A_19025-03",
      "A_19225-02",
      "A_20704"
     ]
    },
    {
     "g": "Signaturen des Fachdienstes",
     "a": [
      "A_19029-06",
      "A_19233-06",
      "A_20765-02",
      "A_20974-01"
     ]
    }
   ]
  },
  {
   "id": "com",
   "n": "Nachrichten und Zuweisung",
   "sub": "Communication",
   "d": "Über Nachrichten (FHIR-Ressource Communication) tauschen die Beteiligten Informationen zu einem E-Rezept aus, etwa wenn Versicherte ein Rezept verbindlich einer Apotheke zuweisen. Bei DiGA-Verordnungen weisen Versicherte das Rezept auf dieselbe Weise ihrer Krankenkasse zu und übergeben dabei Task-ID und AccessCode.",
   "src": [
    "eb-api-erp-docs-erp-abrufen-adoc",
    "eb-api-erp-docs-erp-diga-adoc",
    "eb-prodt-erp-fd-1-10-0-0"
   ],
   "links": [
    "task",
    "ext:app",
    "ext:avs",
    "ext:kk"
   ],
   "groups": [
    {
     "g": "Nachricht einstellen",
     "a": [
      "A_19447-06",
      "A_19448-04",
      "A_20231-01",
      "A_20258"
     ]
    }
   ]
  },
  {
   "id": "prot",
   "n": "Protokoll für Versicherte",
   "sub": "AuditEvent",
   "d": "Der Fachdienst protokolliert Zugriffe auf die E-Rezepte einer versicherten Person mit der Rolle des Zugreifenden und einer leicht verständlichen Beschreibung. Versicherte können diese Einträge abrufen, auch Übermittlungen an die ePA werden dort vermerkt.",
   "src": [
    "spec-fd-erp",
    "eb-prodt-erp-fd-1-10-0-0"
   ],
   "links": [
    "vau",
    "epa",
    "ext:app"
   ],
   "groups": [
    {
     "g": "Versichertenprotokoll",
     "a": [
      "A_19284-14",
      "A_19302",
      "A_19296-04",
      "A_19397",
      "A_25962"
     ]
    }
   ]
  },
  {
   "id": "epa",
   "n": "Übermittlung an die ePA",
   "sub": "Medikationsliste im Aktensystem",
   "d": "Nach dem Aktivieren stellt der Fachdienst die Verordnungsdaten und nach dem Abschließen die Dispensierdaten für die ePA bereit. Er findet das zuständige Aktensystem über den Information Service und übermittelt die Daten an dessen Medication Service für die Medikationsliste. Hat die versicherte Person widersprochen, übermittelt er nichts.",
   "src": [
    "eb-f-erp-epa-1-2-1",
    "spec-fd-erp",
    "eb-prodt-erp-fd-1-10-0-0",
    "eb-ig-epa-medication-1-3-2"
   ],
   "links": [
    "task",
    "prot",
    "vau",
    "ext:aks"
   ],
   "mod": "epa",
   "groups": [
    {
     "g": "Daten bereitstellen",
     "a": [
      "A_25925",
      "A_25928-01",
      "A_25951-01"
     ]
    },
    {
     "g": "Sichere Verbindung zum Aktensystem",
     "a": [
      "A_25971",
      "A_25972",
      "A_25935"
     ]
    }
   ]
  }
 ],
 "open": [
  "Kapitel 6 von gemSpec_FD_eRp 2.6.0 (Task, Communication, AuditEvent, ePA Medication Service) lag hinter der Lesegrenze von 120.000 Zeichen. Auch Version 2.0.0 reichte nicht bis dorthin. Für die Workflow-AFOs (A_19019-01, A_19025-03, A_19029-06, A_19167-04, A_19168-01, A_19225-02, A_19231-02, A_19233-06, A_19248-05) und die Communication-AFOs sind daher nur Nummer, Titel und Prüfverfahren aus dem Steckbrief bekannt. Die Reihenfolge der Schritte ist in der öffentlichen API-Dokumentation der gematik geprüft (Repository gematik/api-erp).",
  "Der Teil com hat keinen gelesenen AFO-Text, der Teil task nur einen (A_19390-01).",
  "Die Texte von A_25925, A_25971, A_25972 und A_25935 sind in gemF_eRp_ePA 1.2.1 (2024) gelesen. Die Kennungen sind im aktuellen Steckbrief gleich. A_25928 hatte dort kein Suffix, aktuell gilt A_25928-01. Deren Text ist nicht gelesen, ebenso der Text von A_25951-01. Das Verhalten bei Widerspruch steht aber in Kapitel 5.5.1 von gemSpec_FD_eRp 2.6.0.",
  "Prüfverfahren für A_19683, A_19711-01, A_19713, A_19390-01, A_20704, A_20765-02 und A_20974-01 nicht ermittelt.",
  "Dass die Quittung signiert ist, ist durch die API-Dokumentation (erp_abrufen.adoc) belegt. Der AFO-Text von A_19233-06 ist nicht gelesen."
 ]
});
TI.ebene({
 "node": "kim",
 "title": "KIM-Fachdienst",
 "summary": "KIM ist der sichere E-Mail-Dienst der TI, in den Spezifikationen heißt er KOM-LE. Das KIM-Clientmodul in der Einrichtung signiert und verschlüsselt jede Nachricht nach S/MIME, einem Standard für sichere E-Mails, bevor es sie an den KIM-Fachdienst übergibt. Erst das Clientmodul des Empfängers entschlüsselt sie wieder. Der Fachdienst besteht aus Mail Server, Account Manager und dem KAS für große Anhänge; die geltenden Steckbriefe gehören zum Release KIM 1.5.5-2.",
 "src": [
  "spec-cm-komle",
  "eb-spec-fd-komle-1-25-0",
  "eb-prodt-fd-komle-1-0-0"
 ],
 "ext": [
  {
   "id": "praxis",
   "n": "Mailprogramm im Primärsystem",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "kon",
   "n": "Konnektor mit SMC-B",
   "side": "left",
   "node": "kon"
  },
  {
   "id": "vzd",
   "n": "Verzeichnisdienst",
   "side": "right",
   "node": "vzd"
  },
  {
   "id": "fd2",
   "n": "KIM-Fachdienste anderer Anbieter",
   "side": "right",
   "node": null
  },
  {
   "id": "empf",
   "n": "Empfänger, z. B. Krankenkasse",
   "side": "right",
   "node": "kk"
  }
 ],
 "parts": [
  {
   "id": "cm",
   "n": "KIM-Clientmodul",
   "sub": "Signiert, verschlüsselt, prüft",
   "d": "Das Clientmodul läuft in der Einrichtung zwischen Mailprogramm und KIM-Fachdienst. Für das Mailprogramm ist es ein Zwischenstück (Proxy): Es nimmt Nachrichten per SMTP an und liefert sie per POP3 aus. Beim Senden lässt es jede Nachricht über den Konnektor mit der SMC-B signieren und für die Empfänger verschlüsseln, beim Abholen entschlüsselt es sie und prüft die Signatur.",
   "src": [
    "spec-cm-komle"
   ],
   "links": [
    "mail",
    "am",
    "kas",
    "ext:praxis",
    "ext:kon",
    "ext:vzd"
   ],
   "groups": [
    {
     "g": "Senden: signieren und verschlüsseln",
     "a": [
      "KOM-LE-A_2020-01",
      "KOM-LE-A_2023",
      "KOM-LE-A_2022-02",
      "KOM-LE-A_2025-02"
     ]
    },
    {
     "g": "Abholen: entschlüsseln und prüfen",
     "a": [
      "KOM-LE-A_2042",
      "KOM-LE-A_2045",
      "KOM-LE-A_2048-03"
     ]
    },
    {
     "g": "Datenschutz",
     "a": [
      "KOM-LE-A_2005"
     ]
    }
   ]
  },
  {
   "id": "mail",
   "n": "Mail Server",
   "sub": "SMTP-Annahme und POP3-Abholung",
   "d": "Der Mail Server nimmt Nachrichten der Clientmodule per SMTP an, leitet sie an andere KIM-Fachdienste weiter und hält eingehende Nachrichten zur Abholung per POP3 bereit. Er arbeitet nur innerhalb der TI und nur über TLS-gesicherte Verbindungen.",
   "src": [
    "eb-spec-fd-komle-1-25-0"
   ],
   "links": [
    "cm",
    "am",
    "ext:fd2",
    "ext:empf"
   ],
   "groups": [
    {
     "g": "Nur innerhalb der TI",
     "a": [
      "KOM-LE-A_2185-01",
      "A_21816",
      "KOM-LE-A_2143"
     ]
    },
    {
     "g": "Echter Absender",
     "a": [
      "A_23421",
      "A_23422-02"
     ]
    },
    {
     "g": "Größe",
     "a": [
      "A_24022-02"
     ]
    }
   ]
  },
  {
   "id": "am",
   "n": "Account Manager",
   "sub": "Konten und Eintrag im VZD",
   "d": "Der Account Manager verwaltet die KIM-Konten. Er prüft bei Registrierung und Abmeldung die Echtheit des Teilnehmers und seiner Angaben. Danach trägt er die KIM-Adresse mit der KIM-Version als Fachdaten in den Verzeichnisdienst ein.",
   "src": [
    "eb-spec-fd-komle-1-25-0"
   ],
   "links": [
    "cm",
    "mail",
    "ext:vzd"
   ],
   "groups": [
    {
     "g": "Eintrag im Verzeichnisdienst",
     "a": [
      "A_21376-01",
      "A_19591-02",
      "A_26506"
     ]
    },
    {
     "g": "KIM-Adressen und Konten",
     "a": [
      "A_21456-01",
      "KOM-LE-A_2150"
     ]
    }
   ]
  },
  {
   "id": "kas",
   "n": "KAS für große Anhänge",
   "sub": "Ablage großer Nachrichten",
   "d": "Der KOM-LE Attachment Service (KAS) speichert verschlüsselte Inhalte großer Nachrichten. Ist eine Nachricht größer als 15 MiB, verschlüsselt das Clientmodul den Inhalt, lädt ihn auf den KAS und schickt in der Nachricht nur die Angaben zum Abruf mit. Das Clientmodul des Empfängers lädt den Inhalt herunter und entschlüsselt ihn. So sind Nachrichten von mehreren hundert Megabyte möglich.",
   "src": [
    "eb-spec-fd-komle-1-25-0",
    "spec-cm-komle"
   ],
   "links": [
    "cm",
    "ext:empf"
   ],
   "groups": [
    {
     "g": "Ablegen",
     "a": [
      "A_19359-11",
      "A_19377",
      "A_21386-02"
     ]
    },
    {
     "g": "Abrufen und löschen",
     "a": [
      "A_19380-04",
      "A_22410-01",
      "A_19385-03"
     ]
    }
   ]
  }
 ],
 "open": [
  "Die Texte zu Entschlüsselung und Signaturprüfung (KOM-LE-A_2042, KOM-LE-A_2045, KOM-LE-A_2048-03) und KOM-LE-A_2025-02 liegen im abgeschnittenen Teil von gemSpec_CM_KOMLE. Nummer, Titel und Prüfverfahren stammen aus dem Steckbrief, ein eigener Satz fehlt deshalb.",
  "Die Länge der Karenzzeit beim Löschen im KAS (A_19385-03) war nicht lesbar.",
  "Zur Größe: Der Mail Server lehnt Nachrichten über 21 MiB ab (A_24022-02), größere Inhalte laufen über den KAS. Laut Konfigurationstabelle in gemSpec_FD_KOMLE muss KIM 1.5 mindestens 500 MB netto unterstützen. Eine genaue Obergrenze ist im Text deshalb bewusst nicht genannt.",
  "Nicht geprüft: ob Krankenkassen ihre KIM-Nachrichten über einen Basis-Consumer abholen (Kartenszene „KIM an die Kasse“, Schritt 4). Das Abholen per POP3 ist belegt.",
  "Ob die Prüfung der Berechtigung beim Account Manager mit SMC-B oder Telematik-ID erfolgt, steht im gelesenen Systemüberblick nicht.",
  "Nicht in einer Quelle der gematik nachgelesen: das Beispiel eAU im Text und in der Kartenszene, weil das Abrufkontingent erschöpft war. Die Spezifikationen nennen den Inhalt einer Nachricht nicht."
 ]
});
TI.ebene({
 "node": "tim",
 "title": "TI-Messenger",
 "summary": "Der TI-Messenger (TI-M) ist ein Sofortnachrichtendienst der TI auf Basis des offenen Matrix-Protokolls. Jede Organisation erhält bei einem Anbieter einen Messenger-Service, und alle Messenger-Services bilden über die Föderationsliste im FHIR-Directory einen geschlossenen Verbund. Die Clients unterstützen Ende-zu-Ende-Verschlüsselung. TI-M Pro ist für Einrichtungen des Gesundheitswesens gedacht, TI-M ePA für Versicherte, denen ihre Krankenkasse den Dienst in der ePA-App anbietet.",
 "src": [
  "eb-spec-ti-m-basis-1-3-0",
  "eb-spec-ti-m-pro-1-2-0",
  "spec-tim-epa"
 ],
 "ext": [
  {
   "id": "praxis",
   "n": "Nutzer in Einrichtungen",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "vers",
   "n": "ePA-App der Versicherten",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "vzd",
   "n": "VZD-FHIR-Directory",
   "side": "right",
   "node": "vzd"
  },
  {
   "id": "foed",
   "n": "Andere Messenger-Services",
   "side": "right",
   "node": null
  },
  {
   "id": "idp",
   "n": "Sektoraler IdP der Kasse",
   "side": "right",
   "node": "idp"
  },
  {
   "id": "idpd",
   "n": "Zentraler IDP-Dienst",
   "side": "right",
   "node": "idpd"
  }
 ],
 "parts": [
  {
   "id": "client",
   "n": "TI-M Client",
   "sub": "App mit Ende-zu-Ende-Verschlüsselung",
   "d": "Die App auf dem Gerät der Nutzerinnen und Nutzer gleicht Nachrichten und Räume mit dem Matrix-Homeserver ab. Sie verschlüsselt und entschlüsselt Nachrichten lokal auf dem Gerät. In Einrichtungen heißt sie TI-M Client Pro, Versicherte nutzen den TI-M Client ePA in der ePA-App ihrer Krankenkasse.",
   "src": [
    "eb-spec-ti-m-basis-1-3-0",
    "spec-tim-epa"
   ],
   "links": [
    "proxy",
    "ext:praxis",
    "ext:vzd"
   ],
   "groups": [
    {
     "g": "Verschlüsselung",
     "a": [
      "A_25559",
      "A_25573",
      "A_25570"
     ]
    },
    {
     "g": "Schutz auf dem Gerät",
     "a": [
      "A_26023-01",
      "A_25523"
     ]
    }
   ]
  },
  {
   "id": "proxy",
   "n": "Messenger-Proxy",
   "sub": "Prüft Clients und Föderation",
   "d": "Jeder Messenger-Service hat einen Messenger-Proxy, über den der gesamte Verkehr seines Homeservers läuft. Er lässt nur zugelassene Clients zu und prüft anhand der Föderationsliste, ob ein anderer Server zum TI-Messenger gehört.",
   "src": [
    "eb-spec-ti-m-basis-1-3-0"
   ],
   "links": [
    "client",
    "hs",
    "reg",
    "ext:foed",
    "ext:vzd"
   ],
   "groups": [
    {
     "g": "Alles über den Proxy",
     "a": [
      "A_25378-01"
     ]
    },
    {
     "g": "Föderation prüfen",
     "a": [
      "AF_10064-02",
      "A_25532-01",
      "A_25632",
      "A_25635",
      "A_25636"
     ]
    }
   ]
  },
  {
   "id": "hs",
   "n": "Matrix-Homeserver",
   "sub": "Konten, Räume, Austausch",
   "d": "Der Homeserver setzt die Matrix-Spezifikation um. Er verwaltet Konten und Räume, gibt Zugriffstoken an die Clients aus und tauscht Nachrichten mit den Homeservern anderer Messenger-Services aus. Diesen Austausch zwischen Servern nennt man Föderation.",
   "src": [
    "eb-spec-ti-m-basis-1-3-0"
   ],
   "links": [
    "proxy",
    "orgadmin"
   ],
   "groups": [
    {
     "g": "Matrix-Standard",
     "a": [
      "A_25641-02",
      "A_25530",
      "A_25344"
     ]
    },
    {
     "g": "Sicherheit",
     "a": [
      "A_25528",
      "A_25352",
      "A_25353"
     ]
    }
   ]
  },
  {
   "id": "reg",
   "n": "Registrierungs-Dienst",
   "sub": "Prüft Organisationen, stellt bereit",
   "d": "Der Registrierungs-Dienst ist die zentrale Verwaltung beim Anbieter. Er prüft die Identität einer Organisation, etwa mit ihrer SMC-B über den zentralen IDP-Dienst oder über ihre KIM-Adresse, und legt danach ein Org-Admin-Konto an. Er stellt Messenger-Services bereit und pflegt deren Domains in der Föderationsliste.",
   "src": [
    "eb-spec-ti-m-basis-1-3-0"
   ],
   "links": [
    "orgadmin",
    "proxy",
    "ext:vzd",
    "ext:idpd"
   ],
   "groups": [
    {
     "g": "Identität der Organisation",
     "a": [
      "A_25354",
      "A_25357-01",
      "A_25309",
      "A_25369"
     ]
    },
    {
     "g": "Konten und Dienste",
     "a": [
      "A_25370",
      "A_25356"
     ]
    }
   ]
  },
  {
   "id": "orgadmin",
   "n": "Org-Admin-Client",
   "sub": "Verwaltung durch die Organisation",
   "d": "Mit dem Org-Admin-Client verwaltet die Administration einer Organisation die Nutzerkonten und Geräte ihres Messenger-Service. In TI-M Pro pflegt sie damit auch die Einträge der Organisation im FHIR-Directory. Verwaltung und Kommunikation haben getrennte Oberflächen.",
   "src": [
    "eb-spec-ti-m-basis-1-3-0",
    "eb-spec-ti-m-pro-1-2-0"
   ],
   "links": [
    "reg",
    "hs",
    "ext:vzd"
   ],
   "groups": [
    {
     "g": "Nutzer und Geräte verwalten",
     "a": [
      "A_26394-01",
      "A_26395"
     ]
    },
    {
     "g": "Rollen trennen",
     "a": [
      "A_26396",
      "A_25601",
      "A_30239"
     ]
    }
   ]
  },
  {
   "id": "epa",
   "n": "TI-M ePA für Versicherte",
   "sub": "Angebot der Krankenkasse",
   "d": "Für Versicherte stellt die Krankenkasse einen eigenen Messenger-Service bereit. Den TI-M Client ePA nutzen sie in der ePA-App der Kasse, angemeldet über den sektoralen Identity Provider der Kasse. Zwei Versicherte können sich nicht gegenseitig einladen, und öffentliche oder unverschlüsselte Räume gibt es nicht.",
   "src": [
    "spec-tim-epa"
   ],
   "links": [
    "proxy",
    "ext:vers",
    "ext:idp",
    "ext:vzd"
   ],
   "groups": [
    {
     "g": "Angebot und Anmeldung",
     "a": [
      "A_25690",
      "A_25696"
     ]
    },
    {
     "g": "Schutz der Versicherten",
     "a": [
      "A_25705",
      "A_26375",
      "A_25681-01",
      "A_25996-02"
     ]
    }
   ]
  }
 ],
 "open": [
  "Push-Gateway: Laut gemSpec_TI-M_Basis benachrichtigt der Messenger-Proxy das vom Client gewählte Push-Gateway. Kapitel 5.4 zu Push-Benachrichtigungen liegt im abgeschnittenen Teil der Seite. Die Steckbriefe nennen A_22808-01 \"Push-Benachrichtigungen Timing\" und A_25034 \"TI-M Fachdienst - Push Notifications Datenschutz\" (beide Sicherheitsgutachten in gemProdT_TI-M_FD_Pro) sowie A_22965-01 \"Push-Benachrichtigungen Messenger-Anbieter\" (Sicherheitsgutachten in gemAnbT_TI-M_Pro). Texte und Quelldokument sind nicht gelesen, deshalb gibt es keinen eigenen Teil und keinen Nachbarn dafür.",
  "Texte zur Föderationsprüfung (AF_10064-02, A_25532-01, A_25636) liegen in Kapitel 5.2.1 von gemSpec_TI-M_Basis im abgeschnittenen Teil. Nur Nummer, Titel und Prüfverfahren aus dem Steckbrief.",
  "Zu A_25354 ist nur eine Kurzfassung gelesen, der Satz zum Inhalt fehlt deshalb.",
  "Die Anforderungsliste von gemSpec_TI-M_Basis nennt A_26436 \"Bereitstellung im Internet\" beim Registrierungs-Dienst. Nicht gelesen: ob und wie weit der TI-Messenger über das Internet statt über das TI-Netz läuft. Für die Zone des Bausteins könnte das wichtig sein.",
  "Die Prüfverfahren der Registrierungs-AFOs stammen aus dem Anbietertypsteckbrief gemAnbT_TI-M_Pro, nicht aus einem Produkttypsteckbrief.",
  "A_30239 steht nicht im Steckbrief gemProdT_TI-M_Client_Pro (PTV 1.1.0-0), deshalb ohne Prüfverfahren. Die Prüfverfahren der Anforderungen aus gemSpec_TI-M_ePA sind nicht in den ePA-Steckbriefen geprüft, weil das Abrufkontingent erschöpft war."
 ]
});
TI.ebene({
 "node": "vsdm",
 "title": "VSDM 2.0",
 "summary": "Mit VSDM 2.0 (Versichertenstammdatenmanagement) ruft das Primärsystem die Versichertenstammdaten (VSD) online beim Fachdienst VSDM ab, statt sie von der eGK zu lesen. Der Anbieter des Fachdienstes verbindet dafür einen ZETA-Guard und einen Resource Server mit der VSDService-API zu einem Dienst. Der Guard prüft Access Token und PoPP-Token, der Resource Server liefert die Daten als FHIR-Bundle und eine Prüfziffer für die Abrechnung. Die eGK wird nicht mehr aktualisiert.",
 "src": [
  "eb-spec-vsdm-2-1-5-0"
 ],
 "ext": [
  {
   "id": "praxis",
   "n": "Primärsystem",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "egk",
   "n": "eGK (nur offline gelesen)",
   "side": "left",
   "node": "egk"
  },
  {
   "id": "popp",
   "n": "PoPP-Dienst (Prüfschlüssel)",
   "side": "right",
   "node": "popp"
  },
  {
   "id": "kk",
   "n": "Krankenkasse (Datenquelle)",
   "side": "right",
   "node": "kk"
  }
 ],
 "parts": [
  {
   "id": "cs",
   "n": "Clientsystem im Primärsystem",
   "sub": "Abruf, Speicherung, Abrechnung",
   "d": "Das Primärsystem ruft die VSDService-API auf und schickt das PoPP-Token als Versorgungskontextnachweis im Header PoPP mit, dazu den zuletzt gespeicherten Änderungsindikator. Es speichert Stammdaten, Änderungsindikator und Prüfziffer und nutzt die Prüfziffer für die Abrechnung. Ist der Fachdienst nicht erreichbar, darf es die Daten aus dem ungeschützten Bereich der eGK lesen.",
   "src": [
    "eb-spec-vsdm-2-1-5-0",
    "eb-sst-cs-vsdm-2-1-2-1-0"
   ],
   "links": [
    "zc",
    "ext:praxis",
    "ext:egk"
   ],
   "groups": [
    {
     "g": "Abruf",
     "a": [
      "A_26711-01",
      "A_26712-01",
      "A_26710-02"
     ]
    },
    {
     "g": "Speichern, abrechnen, Offline-Fall",
     "a": [
      "A_26701",
      "A_26702",
      "A_26900-01",
      "A_28038"
     ]
    }
   ]
  },
  {
   "id": "zc",
   "n": "ZETA-Client des Primärsystems",
   "sub": "Anmeldung mit SM(C)-B über ZETA",
   "d": "Die gesamte Kommunikation mit dem Fachdienst läuft über den ZETA-Client des Primärsystems. Die Einrichtung authentisiert sich mit einem durch die SM(C)-B signierten JWT und DPoP. Zusätzlich zu TLS verschlüsselt ein ZETA/ASL-Kanal, eine weitere Verschlüsselungsschicht, die Inhalte bis in den Guard des Fachdienstes. ASL steht laut gemSpec_ZETA für Application Security Layer.",
   "src": [
    "eb-spec-vsdm-2-1-5-0",
    "eb-sst-cs-vsdm-2-1-2-1-0",
    "eb-spec-zeta-1-0-0",
    "spec-zeta"
   ],
   "links": [
    "cs",
    "guard"
   ],
   "mod": "zerotrust",
   "groups": [
    {
     "g": "Über ZETA kommunizieren",
     "a": [
      "A_27357",
      "A_26984",
      "A_26724",
      "A_26726"
     ]
    },
    {
     "g": "Fehler und Last",
     "a": [
      "A_25339",
      "A_27014-03"
     ]
    }
   ]
  },
  {
   "id": "guard",
   "n": "ZETA-Guard des Fachdienstes",
   "sub": "prüft Token und PoPP-Token",
   "d": "Der Anbieter betreibt vor dem Resource Server einen ZETA-Guard mit HTTP-Proxy und Autorisierungsserver. Der Autorisierungsserver gibt Token nur an Einrichtungen freigegebener Berufsgruppen aus, die sich mit ihrer SM(C)-B angemeldet haben; ein Access Token gilt standardmäßig 5 Minuten. Der HTTP-Proxy prüft bei jedem Abruf das PoPP-Token und leitet nur erlaubte GET-Anfragen weiter.",
   "src": [
    "eb-spec-vsdm-2-1-5-0"
   ],
   "links": [
    "zc",
    "rs",
    "ext:popp"
   ],
   "mod": "zerotrust",
   "groups": [
    {
     "g": "PoPP-Token prüfen",
     "a": [
      "A_27329",
      "A_27330"
     ]
    },
    {
     "g": "Zugang begrenzen",
     "a": [
      "A_26743",
      "A_26746",
      "A_26985",
      "A_26733"
     ]
    }
   ]
  },
  {
   "id": "rs",
   "n": "Resource Server (VSDService)",
   "sub": "liefert VSD als FHIR-Bundle",
   "d": "Der Resource Server stellt die VSDService-API bereit. Er findet die Stammdaten über die Krankenversichertennummer (KVNR) aus dem PoPP-Token und vergleicht den Änderungsindikator des Clients mit dem aktuellen Stand. Nur bei einer Änderung schickt er die Daten als FHIR-Bundle (Datenformat für Gesundheitsdaten), die Prüfziffer steht in jeder fehlerfreien Antwort.",
   "src": [
    "eb-spec-vsdm-2-1-5-0",
    "eb-prodt-vsdm-2-fd-1-3-1-0"
   ],
   "links": [
    "guard",
    "ext:kk"
   ],
   "groups": [
    {
     "g": "Richtige Daten",
     "a": [
      "A_26759",
      "A_26763"
     ]
    },
    {
     "g": "Nur Änderungen senden",
     "a": [
      "A_26755-03",
      "A_26761",
      "A_26757-01",
      "A_26764-01"
     ]
    }
   ]
  }
 ],
 "open": [
  "Prüfverfahren der Anforderungen an HTTP-Proxy und Autorisierungsserver des Fachdienstes (A_27329, A_27330, A_26743, A_26746, A_26985, A_26733) nicht gefunden: Sie stehen nicht im lesbaren Teil von gemProdT_VSDM_2_FD, und gemAnbT_VSDM_2_FD war nur bis Abschnitt 3.1.3 lesbar.",
  "gemSpec_VSDM_2 legt nicht fest, ob die Kasse den Fachdienst selbst betreibt oder einen Dienstleister beauftragt.",
  "Nicht gelesen: der Text von A_26701, A_26702, A_26710-02, A_26726, A_25339, A_27014-03, A_26985 und A_26733.",
  "A_26724 verweist auf einen eigenen Steckbrief für den ZETA-Client im Primärsystem. Name und Inhalt dieses Steckbriefs sind nicht geprüft.",
  "Die Erklärung des ZETA/ASL-Kanals als Verschlüsselung bis in den Guard stützt sich auf A_26731 (HTTP-Proxy, ZETA/ASL) in gemSpec_VSDM_2 und auf gemSpec_ZETA 1.0.0 (A_26480, Server-Seite im HTTP-Proxy)."
 ]
});
TI.ebene({
 "node": "kk",
 "title": "Krankenkasse",
 "summary": "Die Krankenkasse ist als Kostenträger die Anbieterin der ePA für ihre Versicherten. Sie legt Aktenkonten über das Account Management des Aktensystems an, hinterlegt Widersprüche und stellt den TI-Messenger für Versicherte bereit. Im E-Rezept bearbeitet sie Verordnungen für digitale Gesundheitsanwendungen (DiGA). Dafür nutzt sie eigene Clientsysteme, die die Festlegungen der gematik erfüllen müssen.",
 "src": [
  "eb-spec-aktensystem-epafueralle-2-0-0",
  "eb-sst-cs-epa-ktr-1-2-0-0",
  "spec-tim-epa",
  "eb-f-erp-diga-1-0-0",
  "eb-sst-cs-erp-ktr-1-3-0-0"
 ],
 "ext": [
  {
   "id": "erp",
   "n": "E-Rezept-Fachdienst",
   "side": "left",
   "node": "erp"
  },
  {
   "id": "bc",
   "n": "Basis-Consumer (KIM, Netzzugang)",
   "side": "left",
   "node": "bc"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst",
   "side": "left",
   "node": "idpd"
  },
  {
   "id": "diga",
   "n": "DiGA (Freischaltcode)",
   "side": "left",
   "node": "diga"
  },
  {
   "id": "aks",
   "n": "ePA-Aktensystem",
   "side": "right",
   "node": "aks"
  },
  {
   "id": "tim",
   "n": "TI-Messenger",
   "side": "right",
   "node": "tim"
  },
  {
   "id": "idp",
   "n": "Sektoraler IdP",
   "side": "right",
   "node": "idp"
  },
  {
   "id": "vsdm",
   "n": "VSDM 2.0",
   "side": "right",
   "node": "vsdm"
  }
 ],
 "parts": [
  {
   "id": "epa",
   "n": "ePA für die Versicherten",
   "sub": "Aktenkonten, Widersprüche, Dokumente",
   "d": "Die Kasse legt über die Schnittstelle Account Management Aktenkonten für ihre Versicherten an, hinterlegt Widersprüche gegen die ePA und kann Aktenkonten löschen lassen. Dafür legt sie dem Aktensystem ein gültiges Token zur Krankenversichertennummer (KVNR-Token) vor. Außerdem kann sie Dokumente als Kostenträgerinformation gekennzeichnet in die Akte einstellen.",
   "src": [
    "eb-spec-aktensystem-epafueralle-2-0-0",
    "eb-sst-cs-epa-ktr-1-2-0-0",
    "eb-ilf-ps-epa-4-0-0"
   ],
   "links": [
    "ext:aks"
   ],
   "mod": "epa",
   "groups": [
    {
     "g": "Aktenkonten verwalten",
     "a": [
      "A_30607",
      "A_30373",
      "A_30403",
      "A_30608"
     ]
    },
    {
     "g": "Daten einstellen",
     "a": [
      "A_19394-08",
      "A_24494"
     ]
    }
   ]
  },
  {
   "id": "diga",
   "n": "DiGA-Verordnungen im E-Rezept",
   "sub": "Kostenträger, Flowtype 162",
   "d": "Verordnungen für digitale Gesundheitsanwendungen (DiGA) laufen als Flowtype 162 über den E-Rezept-Fachdienst. Die versicherte Person weist die Verordnung ihrer Kasse zu. Die Kasse meldet sich über den Basis-Consumer mit ihrer SM-B am IDP-Dienst an, ruft die Verordnung ab, prüft den Anspruch und hinterlegt einen Freischaltcode als Abgabedaten. Danach erhält sie eine vom Fachdienst signierte Quittung.",
   "src": [
    "eb-f-erp-diga-1-0-0",
    "eb-api-erp-docs-erp-diga-adoc",
    "eb-ilf-ps-erp-1-14-0",
    "eb-sst-cs-erp-ktr-1-3-0-0",
    "spec-bc"
   ],
   "links": [
    "ext:erp",
    "ext:bc",
    "ext:idpd",
    "ext:diga"
   ],
   "mod": "diga",
   "groups": [
    {
     "g": "Anmeldung am IDP-Dienst",
     "a": [
      "A_20661-01",
      "A_20668-01",
      "A_20673-02"
     ]
    },
    {
     "g": "Verordnung abrufen",
     "a": [
      "A_18617-01",
      "A_18511-01",
      "A_19741-01",
      "A_19558-01"
     ]
    },
    {
     "g": "Abgabe dokumentieren",
     "a": [
      "A_26004-01",
      "A_18514-01"
     ]
    },
    {
     "g": "Rückgabe und Nachricht",
     "a": [
      "A_18512-01",
      "A_19013-01"
     ]
    }
   ]
  },
  {
   "id": "dienste",
   "n": "Dienste für Versicherte",
   "sub": "TI-Messenger, GesundheitsID",
   "d": "Den TI-Messenger für Versicherte stellt immer die jeweilige Krankenkasse bereit. Beim sektoralen Identity Provider (IdP), über den Versicherte ihre GesundheitsID nutzen, ist die Kasse die Stelle, die die Angaben ihrer Versicherten bestätigt. Den VSDM-2-Fachdienst und den Empfang von KIM-Nachrichten beschreiben die Bausteine VSDM 2.0, KIM-Fachdienst und Basis-Consumer.",
   "src": [
    "spec-tim-epa",
    "eb-spec-idp-sek-3-3-0"
   ],
   "links": [
    "ext:tim",
    "ext:idp",
    "ext:vsdm",
    "ext:bc"
   ],
   "groups": [
    {
     "g": "TI-Messenger",
     "a": [
      "A_25690"
     ]
    }
   ]
  }
 ],
 "open": [
  "Nicht geprüft: dass die Kasse ihren VSDM-2-Fachdienst selbst oder über einen Dienstleister betreibt und KIM-Nachrichten über einen Basis-Consumer empfängt. Auch Schritt 5 der Kartenszene „KIM an die Kasse“ (Entschlüsselung mit dem Schlüssel der Kasse) ist nicht geprüft. Das gehört zu den Bausteinen VSDM 2.0, KIM-Fachdienst und Basis-Consumer.",
  "Nicht direkt belegt: dass die Kasse die ePA-App anbietet. gemSpec_TI-M_ePA nennt die ePA-App nur als Frontend des Versicherten, in das der TI-Messenger eingebunden wird.",
  "Die Texte von A_30607, A_30608 und A_19394-08 in gemILF_PS_ePA 4.0.0 lagen hinter der Lesegrenze und sind nicht gelesen.",
  "Prüfverfahren 'Konformitätsbestätigung' für die Kostenträger-AFOs stammt aus der Tabellenüberschrift der beiden gemSST-Steckbriefe. Für A_25690 ist kein Prüfverfahren ermittelt.",
  "Eine weitere AFO aus gemSST_CS_ePA_KTR (A_30609) ist weggelassen, weil ihr Titel den Namen einer Organisation enthält.",
  "Die Titel der AFOs zum sektoralen IdP (A_22242-01, A_22243 in gemSpec_IDP_Sek) sind nicht geprüft und deshalb nicht aufgeführt.",
  "Der Teil dienste hat nur eine belegte AFO (A_25690). Weitere AFOs zum TI-Messenger für Versicherte und zur GesundheitsID sind nicht mit Titel und Fassung geprüft und deshalb weggelassen."
 ]
});
TI.ebene({
 "node": "idpd",
 "title": "IDP-Dienst",
 "summary": "Der IDP-Dienst ist der zentrale Identity Provider der TI. Ein Identity Provider prüft, wer sich anmeldet, und stellt dafür ein Token aus, also einen signierten Nachweis. Einrichtungen weisen sich mit dem Schlüssel ihrer Institution aus: Praxis und Apotheke mit ihrer SMC-B über den Konnektor, die Krankenkasse mit ihrer SM-B über den Basis-Consumer. Die E-Rezept-App meldet ihre Nutzerin mit eGK und PIN an. Wählt die Nutzerin stattdessen die GesundheitsID, leitet der IDP-Dienst die Anmeldung über die App an den sektoralen IdP ihrer Kasse weiter. Der E-Rezept-Fachdienst verlangt bei jedem Aufruf ein ACCESS_TOKEN des IDP-Dienstes und liest daraus die Rolle. Für die ePA holt sich ein Clientsystem, etwa das Backend einer DiGA, beim IDP-Dienst einen Code und reicht ihn beim Aktensystem ein. Diese Innenansicht zeigt die Anforderungen an die Seite, die sich anmeldet. Die Anforderungen an den Dienst selbst stehen in gemSpec_IDP_Dienst und sind nicht im AFO-Verzeichnis.",
 "src": [
  "diga-idp-dienst",
  "eb-spec-idp-frontend-2-0-0",
  "eb-ilf-ps-erp-1-14-0",
  "eb-f-erp-diga-1-0-0",
  "spec-fd-erp",
  "diga-sst-epa"
 ],
 "ext": [
  {
   "id": "vers",
   "n": "E-Rezept-App (eGK oder GesundheitsID)",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "praxis",
   "n": "Praxis mit SMC-B",
   "side": "left",
   "node": "praxis"
  },
  {
   "id": "apo",
   "n": "Apotheke mit SMC-B",
   "side": "left",
   "node": "apo"
  },
  {
   "id": "kk",
   "n": "Krankenkasse mit SM-B",
   "side": "left",
   "node": "kk"
  },
  {
   "id": "erp",
   "n": "E-Rezept-Fachdienst",
   "side": "right",
   "node": "erp"
  },
  {
   "id": "aks",
   "n": "ePA-Aktensystem",
   "side": "right",
   "node": "aks"
  },
  {
   "id": "diga",
   "n": "DiGA-Backend (ePA)",
   "side": "right",
   "node": "diga"
  },
  {
   "id": "idp",
   "n": "Sektoraler IdP (GesundheitsID)",
   "side": "right",
   "node": "idp"
  }
 ],
 "parts": [
  {
   "id": "discovery",
   "n": "Discovery",
   "sub": "Endpunkte und Schlüssel des Dienstes",
   "d": "Am Anfang jeder Anmeldung steht das Discovery Document des IDP-Dienstes. Darin stehen seine Endpunkte und Schlüssel. Es verweist auch auf den Schlüssel PUK_AUTH, mit dem man die Challenges des Dienstes prüft. Das Authenticator-Modul der E-Rezept-App liest das Dokument regelmäßig neu ein, spätestens alle 24 Stunden. Die Signatur des Dokuments prüft es mit dem Zertifikat C.FD.SIG des IDP-Dienstes, das die Rolle oid_idpd tragen muss.",
   "src": [
    "eb-spec-idp-frontend-2-0-0"
   ],
   "links": [
    "challenge",
    "ext:vers"
   ],
   "mod": "erezept",
   "groups": [
    {
     "g": "Discovery Document laden und prüfen",
     "a": [
      "A_20613",
      "A_20614"
     ]
    }
   ]
  },
  {
   "id": "challenge",
   "n": "Challenge und Signatur",
   "sub": "Nachweis mit eGK, SMC-B oder SM-B",
   "d": "Auf eine Anmeldeanfrage antwortet der IDP-Dienst mit einem CHALLENGE_TOKEN, also einer signierten Aufgabe, und mit dem user_consent, der Liste der Daten, die weitergegeben werden. Die anfragende Seite prüft die Signatur und lässt die Challenge mit dem Schlüssel ihrer Identität signieren. In der E-Rezept-App ist das die eGK nach Eingabe der PIN, die App schickt die Antwort verschlüsselt an den IDP-Dienst. Praxis, Apotheke und das Backend einer DiGA nutzen ihre SMC-B über den Konnektor, die Krankenkasse ihre SM-B über den Basis-Consumer. Wählt die Nutzerin in der E-Rezept-App die GesundheitsID, leitet der IDP-Dienst die Anmeldung über die App an den sektoralen IdP weiter. Den Code von dort gibt die App danach an den IDP-Dienst zurück.",
   "src": [
    "eb-spec-idp-frontend-2-0-0",
    "eb-ilf-ps-erp-1-14-0",
    "diga-sst-epa",
    "spec-bc"
   ],
   "links": [
    "discovery",
    "token",
    "ext:vers",
    "ext:praxis",
    "ext:apo",
    "ext:kk",
    "ext:diga",
    "ext:idp"
   ],
   "mod": "erezept",
   "groups": [
    {
     "g": "E-Rezept-App mit eGK",
     "a": [
      "A_20601-02",
      "A_20600",
      "A_19908-01",
      "A_20525",
      "A_20700-07",
      "A_20526-01"
     ]
    },
    {
     "g": "Weiterleitung zur GesundheitsID",
     "a": [
      "A_22299-01",
      "A_22302-01"
     ]
    },
    {
     "g": "Clientsysteme mit SMC-B oder SM-B",
     "a": [
      "A_20661-01",
      "A_24944-01",
      "A_20662-01",
      "A_20663-02",
      "A_20666-02",
      "A_20665-02",
      "A_24751",
      "A_17578-04",
      "A_20667-02"
     ]
    }
   ]
  },
  {
   "id": "token",
   "n": "Token",
   "sub": "Code einlösen, ACCESS_TOKEN, SSO_TOKEN",
   "d": "Nach der geprüften Antwort gibt der IDP-Dienst einen Autorisierungscode aus, den AUTHORIZATION_CODE. Die E-Rezept-App löst ihn am Token-Endpunkt ein und schickt dabei den KEY_VERIFIER mit. Er fasst ihren geheimen CODE_VERIFIER und einen Token-Key zusammen. Nur wer den CODE_VERIFIER kennt, kann den Code einlösen. Zurück kommen ein ID_TOKEN und ein ACCESS_TOKEN. Das ACCESS_TOKEN legen App und Clientsysteme beim Fachdienst vor, der E-Rezept-Fachdienst liest daraus bei jedem Aufruf die Rolle. Ein SSO_TOKEN erlaubt der App spätere Anmeldungen ohne Karte, sie muss es sicher speichern. Ein ePA-Clientsystem reicht seinen Code dagegen im verschlüsselten Kanal beim Aktensystem ein.",
   "src": [
    "eb-spec-idp-frontend-2-0-0",
    "eb-ilf-ps-erp-1-14-0",
    "spec-fd-erp",
    "diga-sst-epa"
   ],
   "links": [
    "challenge",
    "ext:vers",
    "ext:erp",
    "ext:aks"
   ],
   "mod": "erezept",
   "groups": [
    {
     "g": "Code einlösen (E-Rezept-App)",
     "a": [
      "A_20527",
      "A_20740",
      "A_20309",
      "A_21323",
      "A_21324",
      "A_20529-01"
     ]
    },
    {
     "g": "Code und ACCESS_TOKEN (Clientsysteme)",
     "a": [
      "A_20668-01",
      "A_20673-02"
     ]
    },
    {
     "g": "Token annehmen und vorlegen",
     "a": [
      "A_19938-01",
      "A_20283-01",
      "A_20602",
      "A_19390-01"
     ]
    },
    {
     "g": "SSO_TOKEN",
     "a": [
      "A_20917",
      "A_20284-01",
      "A_21322"
     ]
    }
   ]
  }
 ],
 "open": [
  "Nicht im AFO-Verzeichnis: die Anforderungen an den IDP-Dienst selbst aus gemSpec_IDP_Dienst 2.2.0, etwa A_20524-07 und A_22271-04 zu den Claims im Token. Diese Innenansicht zeigt deshalb nur die Anforderungen an die Seite, die sich anmeldet.",
  "Nicht geprüft: wofür der IDP-Dienst den Token-Key verwendet. Belegt ist nur, dass die E-Rezept-App ihn erzeugt und mit dem CODE_VERIFIER im KEY_VERIFIER zusammenfasst (A_21323, A_21324).",
  "Nicht geprüft: wie lange AUTHORIZATION_CODE, ACCESS_TOKEN und SSO_TOKEN des IDP-Dienstes gültig sind.",
  "Viele Anforderungen an das Authenticator-Modul stehen nur in gemSpec_IDP_Frontend und nicht im Produkttypsteckbrief der E-Rezept-App. Für sie ist dort kein eigenes Prüfverfahren genannt.",
  "Auch Praxen melden sich für die ePA über den IDP-Dienst an (gemILF_PS_ePA 4.0.0). Anmelde-AFOs, die nur in diesem Leitfaden stehen, etwa A_24882-01, sind nicht aufgeführt, weil ihre Titel nicht geprüft sind."
 ]
});
TI.ebene({
 "node": "diga",
 "title": "DiGA",
 "summary": "Eine digitale Gesundheitsanwendung (DiGA) ist eine Anwendung, auf die Versicherte nach § 33a SGB V Anspruch haben, wenn das BfArM sie in sein Verzeichnis aufgenommen hat (§ 139e SGB V). Mit der TI hat eine DiGA an vier Stellen zu tun: Versicherte melden sich mit ihrer GesundheitsID an, das Backend der DiGA stellt mit Einwilligung Daten in die ePA ein, die Verordnung kann als E-Rezept über die Krankenkasse laufen, und ab 01.07.2027 müssen bestimmte Hilfsmittel und Implantate ihre Daten auch an DiGA übermitteln können. Für die Anbindung an die TI bestätigt die gematik jede DiGA in einem eigenen Verfahren nach § 327 SGB V.",
 "src": [
  "diga-sgbv-33a",
  "sgbv-139e",
  "diga-digav-7",
  "diga-digav-6a",
  "eb-f-erp-diga-1-0-0",
  "diga-sgbv-374a",
  "diga-zul-best"
 ],
 "ext": [
  {
   "id": "vers",
   "n": "E-Rezept-App der Versicherten",
   "side": "left",
   "node": "vers"
  },
  {
   "id": "kk",
   "n": "Krankenkasse (Freischaltcode)",
   "side": "left",
   "node": "kk"
  },
  {
   "id": "hm",
   "n": "Hilfsmittel und Implantate",
   "side": "left",
   "node": null
  },
  {
   "id": "fed",
   "n": "Federation Master",
   "side": "right",
   "node": "fed"
  },
  {
   "id": "idp",
   "n": "Sektoraler IdP (GesundheitsID)",
   "side": "right",
   "node": "idp"
  },
  {
   "id": "idpd",
   "n": "IDP-Dienst",
   "side": "right",
   "node": "idpd"
  },
  {
   "id": "kon",
   "n": "Konnektor mit SMC-B",
   "side": "right",
   "node": "kon"
  },
  {
   "id": "aks",
   "n": "ePA-Aktensystem",
   "side": "right",
   "node": "aks"
  }
 ],
 "parts": [
  {
   "id": "gid",
   "n": "Anmeldung mit GesundheitsID",
   "sub": "Relying Party der TI-Föderation",
   "d": "Nach § 7 Abs. 5 DiGAV müssen sich Versicherte in der DiGA mit ihrer GesundheitsID anmelden können. Die DiGA ist dafür eine Relying Party der TI-Föderation. Sie prüft die Identität also nicht selbst, sondern verlässt sich auf den sektoralen IdP der Kasse. Ihr Backend holt die signierte Liste der IdPs beim Federation Master und schickt einen Pushed Authorization Request an den gewählten IdP. Nach der Anmeldung löst es den Code ein und prüft das ID_TOKEN. Die AFOs stammen aus gemSpec_IDP_FD 2.2.0. Der Anwendungssteckbrief gemAnw_DiGA verweist noch auf Version 2.1.0.",
   "src": [
    "diga-digav-7",
    "eb-spec-idp-fd-2-2-0",
    "diga-anw"
   ],
   "links": [
    "ext:fed",
    "ext:idp"
   ],
   "mod": "diga",
   "groups": [
    {
     "g": "IdP-Liste und Anfrage",
     "a": [
      "AF_10116",
      "A_23033",
      "AF_10117",
      "A_23048",
      "A_23004-01",
      "A_23183",
      "A_23500"
     ]
    },
    {
     "g": "Code einlösen und ID_TOKEN prüfen",
     "a": [
      "AF_10118",
      "ML-133236",
      "A_23194",
      "A_23195",
      "A_23049",
      "A_23005",
      "A_28484",
      "A_22860-02",
      "ML-133237",
      "A_23035"
     ]
    },
    {
     "g": "Datenschutz und Sitzung",
     "a": [
      "A_23050",
      "A_23078",
      "A_23204"
     ]
    }
   ]
  },
  {
   "id": "epa",
   "n": "Schnittstelle zur ePA",
   "sub": "ePA-Clientsystem im Backend",
   "d": "Nach § 6a DiGAV muss eine DiGA ihre Daten mit Einwilligung der Versicherten in die ePA übermitteln können. Ihr Backend arbeitet dafür als ePA-Clientsystem nach dem Steckbrief gemSST_CS_ePA_DiGA 1.2.0-0. Es findet das Aktensystem mit der Akte und baut einen verschlüsselten Kanal bis in dessen vertrauenswürdige Ausführungsumgebung (VAU) auf. Über den IDP-Dienst meldet es sich mit einer SMC-B an und stellt dann das Dokument ein. Das Aktensystem prüft Titel und Format und legt Dokumente einer DiGA automatisch im passenden Ordner ab. Fast alle AFOs weist der Hersteller mit einer Konformitätsbestätigung nach, A_16187 und A_25392-01 mit einer Herstellererklärung. A_25392-01 betrifft laut Titel die Nutzung der Vorlage der gematik für die Testfallmatrix.",
   "src": [
    "diga-digav-6a",
    "diga-sst-epa",
    "fl-epa-diga-folien"
   ],
   "links": [
    "ext:aks",
    "ext:idpd",
    "ext:kon"
   ],
   "mod": "diga",
   "groups": [
    {
     "g": "Akte finden",
     "a": [
      "A_24380-01",
      "A_24447",
      "A_24435-02",
      "A_24439-02",
      "A_25146",
      "A_26259-01",
      "A_26260",
      "A_24445",
      "A_24344"
     ]
    },
    {
     "g": "VAU-Kanal und TLS",
     "a": [
      "A_24494",
      "A_15549-01",
      "A_24500",
      "A_24502",
      "A_24913",
      "A_24428",
      "A_24608",
      "A_24622",
      "A_24624-01",
      "A_24958",
      "A_24623",
      "A_24627",
      "A_24628-01",
      "A_24629",
      "A_24633",
      "A_24767",
      "A_24773"
     ]
    },
    {
     "g": "Anmeldung über den IDP-Dienst",
     "a": [
      "A_24760",
      "A_24944-01",
      "A_20662-01",
      "A_20663-02",
      "A_20666-02",
      "A_20665-02",
      "A_24751",
      "A_20667-02",
      "A_20668-01",
      "A_24766",
      "A_24401-01"
     ]
    },
    {
     "g": "Dokument vorbereiten und einstellen",
     "a": [
      "A_14932-02",
      "A_14253-01",
      "A_22515-02",
      "A_24505-01",
      "A_26443",
      "A_19957",
      "A_16187",
      "A_24661-04",
      "A_14418-01",
      "A_24998-01",
      "A_22470-06"
     ]
    },
    {
     "g": "Prüfung im Aktensystem",
     "a": [
      "A_25188-02",
      "A_23369-04",
      "A_24864-06",
      "A_25233",
      "A_22994-01"
     ]
    },
    {
     "g": "Ergebnis und Fehlermeldung",
     "a": [
      "A_14691",
      "A_23131-01",
      "A_14179"
     ]
    },
    {
     "g": "Test",
     "a": [
      "A_25392-01"
     ]
    }
   ]
  },
  {
   "id": "rezept",
   "n": "Verordnung und Freischaltcode",
   "sub": "E-Rezept, Flowtype 162",
   "d": "Eine DiGA kann elektronisch verordnet werden, in einem eigenen Ablauf des E-Rezept-Fachdienstes, dem Flowtype 162. Für Ärztinnen und Ärzte ist das bisher freiwillig. Statt einer Apotheke ruft die Krankenkasse die Verordnung ab, prüft den Anspruch und hinterlegt einen Freischaltcode. In ihrer E-Rezept-App weist die Versicherte die Verordnung der Kasse zu und sieht dort später den Code. Das kann auch die App ihrer Krankenkasse sein. Mit dem Code schaltet sie die DiGA frei. Der Hersteller der DiGA hat keinen Zugriff auf den Fachdienst. Die AFOs dieses Teils richten sich deshalb an Praxis, Fachdienst, E-Rezept-App und Kasse.",
   "src": [
    "eb-f-erp-diga-1-0-0",
    "diga-kbv-pn",
    "eb-ilf-ps-erp-1-14-0",
    "spec-fd-erp",
    "eb-spec-erp-fdv-2-6-0"
   ],
   "links": [
    "ext:kk",
    "ext:vers"
   ],
   "mod": "diga",
   "groups": [
    {
     "g": "Praxis verordnet",
     "a": [
      "A_28862",
      "A_26373"
     ]
    },
    {
     "g": "Fachdienst prüft",
     "a": [
      "A_25990",
      "A_25991",
      "A_25993",
      "A_26003-01"
     ]
    },
    {
     "g": "E-Rezept-App",
     "a": [
      "A_26007",
      "A_26013"
     ]
    },
    {
     "g": "Krankenkasse liefert den Code",
     "a": [
      "A_18617-01",
      "A_18511-01",
      "A_26004-01",
      "A_18514-01",
      "A_18512-01",
      "A_19013-01"
     ]
    }
   ]
  },
  {
   "id": "hddt",
   "n": "Gerätedaten (HDDT)",
   "sub": "Hilfsmittel und Implantate, ab 01.07.2027",
   "d": "Ab 01.07.2027 müssen Hilfsmittel und Implantate, die Daten über öffentliche Netze an ihren Hersteller oder an Dritte senden, diese Daten mit Einwilligung der Versicherten auch an gelistete DiGA übermitteln können (§ 374a SGB V). Die technischen Festlegungen trifft das Kompetenzzentrum für Interoperabilität im Gesundheitswesen, das BfArM führt ein Verzeichnis der Schnittstellen. Der Implementierungsleitfaden Health Device Data Transfer (HDDT) 1.0.1 vom 30.04.2026 deckt Diabetes-Selbstmanagement, Lungenfunktion und Blutdruck ab. AFOs der gematik gibt es für diesen Teil nicht.",
   "src": [
    "diga-sgbv-374a",
    "hddt-ig",
    "diga-hddt-roadmap"
   ],
   "links": [
    "ext:hm"
   ],
   "mod": "diga",
   "groups": []
  }
 ],
 "open": [
  "Für den Teil Gerätedaten gibt es keine AFOs der gematik. Nicht geprüft: ob die Festlegungen zu HDDT eigene prüfbare Anforderungen enthalten.",
  "Nicht geprüft: welche Form des TI-Zugangs ein DiGA-Hersteller für die ePA nutzt, etwa Konnektor oder TI-Gateway. Belegt ist die Anmeldung mit einer SMC-B über den IDP-Dienst (gemSST_CS_ePA_DiGA).",
  "Die Bezugsversion für die Anmeldung ist uneinheitlich: gemAnw_DiGA 2.1.0 verweist auf gemSpec_IDP_FD 2.1.0, die AFOs hier stammen aus Version 2.2.0. Vier Nummern haben dort eine neue Endung, sechs fehlen ganz. Die Liste steht im Modul „DiGA in der TI“.",
  "A_20667 steht im Steckbrief gemSST_CS_ePA_DiGA zweimal, als A_20667-02 und als A_20667-03. Aufgeführt ist nur A_20667-02, weil nur sie im AFO-Verzeichnis steht.",
  "Nicht im AFO-Verzeichnis und deshalb nicht aufgeführt: die Anforderungen zum E-Rezept für DiGA in gemSpec_IDP_Dienst (A_20524-07, A_22271-04) und gemSpec_IDP_FD (A_20297-07)."
 ]
});
