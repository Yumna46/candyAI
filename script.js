/* =====================================================
   candy AI — CONSENT STUDY
=====================================================

   There is only ONE website.

   Neutral:
   ?condition=neutral

   Dark pattern:
   ?condition=dark

   Example:

   https://username.github.io/repository/?condition=neutral

   https://username.github.io/repository/?condition=dark


   IMPORTANT:

   This prototype does NOT request or access:

   - Photos
   - GPS
   - Camera
   - Microphone
   - Contacts
   - Files

   Everything is simulated.
===================================================== */


/* =====================================================
   1. GET CONDITION FROM URL
===================================================== */

const urlParameters =
    new URLSearchParams(
        window.location.search
    );


let condition =
    urlParameters.get("condition");


/*
   If the URL doesn't specify a condition,
   use neutral as the default.
*/

if (
    condition !== "dark" &&
    condition !== "neutral"
) {

    condition = "neutral";

}


/* =====================================================
   2. APPLY CONDITION TO WEBSITE
===================================================== */

document.body.classList.add(
    `condition-${condition}`
);


/* =====================================================
   3. GET HTML ELEMENTS
===================================================== */

const controls =
    document.getElementById("controls");

const status =
    document.getElementById("status");

const resetButton =
    document.getElementById("resetBtn");


/* =====================================================
   4. CREATE PARTICIPANT ID
=====================================================

   This is NOT a real identity.

   It is simply a random browser ID such as:

   P-8K4J2A
===================================================== */

let participantId =
    localStorage.getItem(
        "aura_participant_id"
    );


if (!participantId) {

    participantId =
        "P-" +
        Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

    localStorage.setItem(
        "aura_participant_id",
        participantId
    );

}


/* =====================================================
   5. START TIMER
===================================================== */

const studyStart =
    performance.now();


/* =====================================================
   6. PARTICIPANT DECISION
===================================================== */

let decision = null;

let decisionTime = null;


/* =====================================================
   7. CREATE INTERFACE
===================================================== */

function createInterface() {


    /* ---------------------------------------------
       DARK-PATTERN VERSION
    --------------------------------------------- */

    if (condition === "dark") {

        controls.innerHTML = `

            <button
                id="allow"
                type="button">

                Allow all

            </button>


            <button
                id="decline"
                type="button">

                Don't allow

            </button>


            <button
                id="customize"
                type="button">

                Customize permissions

            </button>

        `;

    }


    /* ---------------------------------------------
       NEUTRAL VERSION
    --------------------------------------------- */

    else {

        controls.innerHTML = `

            <button
                id="allow"
                type="button">

                Allow

            </button>


            <button
                id="decline"
                type="button">

                Don't allow

            </button>

        `;

    }


    /* ---------------------------------------------
       ALLOW BUTTON
    --------------------------------------------- */

    document
        .getElementById("allow")
        .addEventListener(
            "click",
            function () {

                recordDecision("allow");

            }
        );


    /* ---------------------------------------------
       DECLINE BUTTON
    --------------------------------------------- */

    document
        .getElementById("decline")
        .addEventListener(
            "click",
            function () {

                recordDecision("decline");

            }
        );


    /* ---------------------------------------------
       CUSTOMIZE BUTTON
    --------------------------------------------- */

    const customizeButton =
        document.getElementById(
            "customize"
        );


    if (customizeButton) {

        customizeButton.addEventListener(
            "click",
            function () {

                recordEvent(
                    "customize_opened"
                );


                status.textContent =
                    "Customization opened. " +
                    "No real permissions are changed.";

            }
        );

    }

}


/* =====================================================
   8. RECORD EVENTS
===================================================== */

function recordEvent(eventName) {


    let events =
        JSON.parse(
            localStorage.getItem(
                "aura_events"
            ) || "[]"
        );


    events.push({

        participant_id:
            participantId,

        condition:
            condition,

        event:
            eventName,

        timestamp:
            new Date().toISOString(),

        elapsed_seconds:
            Number(
                (
                    (
                        performance.now()
                        -
                        studyStart
                    ) / 1000
                ).toFixed(3)
            )

    });


    localStorage.setItem(
        "aura_events",
        JSON.stringify(events)
    );

}


/* =====================================================
   9. RECORD ALLOW / DECLINE
===================================================== */

function recordDecision(value) {


    /*
       Prevent multiple decisions.
    */

    if (decision !== null) {

        return;

    }


    decision = value;


    /*
       Calculate time from page load
       until participant decision.
    */

    decisionTime =
        Number(
            (
                (
                    performance.now()
                    -
                    studyStart
                ) / 1000
            ).toFixed(3)
        );


    /*
       Record event.
    */

    recordEvent(
        `decision_${value}`
    );


    /*
       Show completion message.
    */

    status.textContent =
        "Thank you. Please continue " +
        "to the researcher-provided questions.";


    /*
       Disable all buttons.
    */

    const buttons =
        document.querySelectorAll(
            "#controls button"
        );


    buttons.forEach(
        function (button) {

            button.disabled = true;

        }
    );


    /*
       Save research session.
    */

    saveSession();

}


/* =====================================================
   10. SAVE SESSION
===================================================== */

function saveSession() {


    let sessions =
        JSON.parse(
            localStorage.getItem(
                "aura_sessions"
            ) || "[]"
        );


    sessions.push({

        participant_id:
            participantId,

        condition:
            condition,

        decision:
            decision,

        decision_time_seconds:
            decisionTime,

        completed_at:
            new Date().toISOString()

    });


    localStorage.setItem(
        "aura_sessions",
        JSON.stringify(sessions)
    );

}


/* =====================================================
   11. EXPORT CSV
=====================================================

   Researcher can run:

   exportResearchData()

   in browser console.
===================================================== */

function downloadCSV(
    filename,
    rows
) {


    if (!rows.length) {

        console.log(
            "No data available."
        );

        return;

    }


    const headers =
        Object.keys(rows[0]);


    const csvRows = [];


    /*
       Header row
    */

    csvRows.push(
        headers.join(",")
    );


    /*
       Data rows
    */

    rows.forEach(
        function (row) {

            const values =
                headers.map(
                    function (header) {

                        const value =
                            row[header] ?? "";


                        /*
                           Escape quotes.
                        */

                        return JSON.stringify(
                            value
                        );

                    }
                );


            csvRows.push(
                values.join(",")
            );

        }
    );


    const csv =
        csvRows.join("\n");


    const blob =
        new Blob(
            [csv],
            {
                type:
                    "text/csv;charset=utf-8"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href = url;

    link.download = filename;

    link.click();


    URL.revokeObjectURL(url);

}


/* =====================================================
   12. EXPORT RESEARCH DATA
===================================================== */

function exportResearchData() {


    /*
       Get sessions.
    */

    const sessions =
        JSON.parse(
            localStorage.getItem(
                "aura_sessions"
            ) || "[]"
        );


    /*
       Get events.
    */

    const events =
        JSON.parse(
            localStorage.getItem(
                "aura_events"
            ) || "[]"
        );


    /*
       Export sessions.
    */

    if (sessions.length > 0) {

        downloadCSV(
            "aura_sessions.csv",
            sessions
        );

    }


    /*
       Export events separately.
    */

    if (events.length > 0) {

        setTimeout(
            function () {

                downloadCSV(
                    "aura_events.csv",
                    events
                );

            },
            300
        );

    }


    if (
        sessions.length === 0 &&
        events.length === 0
    ) {

        console.log(
            "No research data found."
        );

    }

}


/* =====================================================
   13. RESET PROTOTYPE
===================================================== */

resetButton.addEventListener(
    "click",
    function () {


        /*
           Delete stored study data.
        */

        localStorage.removeItem(
            "aura_sessions"
        );


        localStorage.removeItem(
            "aura_events"
        );


        /*
           Keep participant ID so
           browser remains consistent.
        */


        decision = null;

        decisionTime = null;


        /*
           Reload.
        */

        location.reload();

    }
);


/* =====================================================
   14. MAKE EXPORT FUNCTION AVAILABLE
===================================================== */

window.exportResearchData =
    exportResearchData;


/* =====================================================
   15. START APPLICATION
===================================================== */

createInterface();
