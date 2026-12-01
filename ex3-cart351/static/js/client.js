/* PLEASE DO NOT CHANGE THIS FRAMEWORK ....
the get requests are all implemented and working ... 
so there is no need to alter ANY of the existing code: 
rather you just ADD your own ... */

window.onload = function () {
  document.querySelector("#queryChoice").selectedIndex = 0;
  //create once :)
  let description = document.querySelector("#Ex4_title");
  //array to hold the dataPoints
  let dataPoints = [];

  // /**** GeT THE DATA initially :: default view *******/
  // /*** no need to change this one  **/
  runQueryDefault("onload");

  /***** Get the data from drop down selection ****/
  let querySelectDropDown = document.querySelector("#queryChoice");

  querySelectDropDown.onchange = function () {
    console.log(this.value);
    let copyVal = this.value;
    console.log(copyVal);
    runQuery(copyVal);
  };

  /******************* RUN QUERY***************************  */
  async function runQuery(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);

      //reset the
      document.querySelector("#childOne").innerHTML = "";
      description.textContent = "";
      document.querySelector("#parent-wrapper").style.background =
        "rgba(51,102,255,.2)";

      switch (queryPath) {
        case "default": {
          displayAsDefault(resJSON);
          break;
        }
        case "one": {
          //sabine done
          displayInCirclularPattern(resJSON);
          break;
        }
        case "two": {
          //sabine done
          displayByGroups(resJSON, "weather", "eventName");
          break;
        }
        /***** TO DO FOR EXERCISE 4 *************************
         ** 1: Once you have implemented the mongodb query in server.py,
         ** you will receive it from the get request (THE FETCH HAS ALREADY BEEN IMPLEMENTED:: SEE ABOVE) 
         ** and will automatically will enter into the correct select case
         **  - based on the value that the user chose from the drop down list...)
         ** You need to design and call a custom display function FOR EACH query that you construct ...
         ** 4 queries - I want 4 UNIQUE display functions - you can use the ones I created
         ** as inspiration ONLY - DO NOT just copy and change colors ... experiment, explore, change ...
         ** you can create your own custom objects - but NO images, video or sound... (will get 0).
         ** bonus: if your visualizations(s) are interactive or animate.
         ****/
        case "three": {
          display3(resJSON)
          // TODO
          break;
        }
        case "four": {
          display4(resJSON);
          break;
        }
        case "five": {
          display5(resJSON);
          break;
        }
        case "six": {
          display6(resJSON);
          break;
        }
        default: {
          console.log("default case");
          break;
        }
      } //switch
    } catch (err) {
      console.log(err);
    }
  }
  //will make a get request for the data ...

  /******************* RUN DEFAULT QUERY***************************  */
  async function runQueryDefault(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);
      displayAsDefault(resJSON);
    } catch (err) {
      console.log(err);
    }
  }
  /*******************DISPLAY AS GROUP****************************/

  function displayByGroups(resultObj, propOne, propTwo) {
    dataPoints = [];
    let finalHeight = 0;
    //order by WEATHER and Have the event names as the color  ....

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(51, 153, 102,1)";
    description.textContent = "BY WEATHER AND ALSO HAVE EVENT NAMES {COLOR}";
    description.style.color = "rgb(179, 230, 204)";

    let coloredEvents = {};
    let resultSet = resultObj.results;

    //reget
    let possibleEvents = resultObj.events;
    let possibleColors = [
      "rgb(198, 236, 217)",
      "rgb(179, 230, 204)",
      "rgb(159, 223, 190)",
      "rgb(140, 217, 177)",
      "rgb(121, 210, 164)",
      "rgb(102, 204, 151)",
      "rgb(83, 198, 138)",
      "rgb(64, 191, 125)",
      "rgb(255, 204, 179)",
      "rgb(255, 170, 128)",
      "rgb(255, 153, 102)",
      "rgb(255, 136, 77)",
      "rgb(255, 119, 51)",
      "rgb(255, 102, 26)",
      "rgb(255, 85, 0)",
      "rgb(230, 77, 0)",
      "rgb(204, 68, 0)",
    ];

    for (let i = 0; i < possibleColors.length; i++) {
      coloredEvents[possibleEvents[i]] = possibleColors[i];
    }

    let offsetX = 20;
    let offsetY = 150;
    // find the weather of the first one ...
    let currentGroup = resultSet[0][propOne];
    console.log(currentGroup);
    let xPos = offsetX;
    let yPos = offsetY;

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the EVENT ...
          coloredEvents[resultSet[i].event_name],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );

      /** check if we have changed group ***/
      if (resultSet[i][propOne] !== currentGroup) {
        //update
        currentGroup = resultSet[i][propOne];
        offsetX += 150;
        offsetY = 150;
        xPos = offsetX;
        yPos = offsetY;
      }
      // if not just keep on....
      else {
        if (i % 10 === 0 && i !== 0) {
          xPos = offsetX;
          yPos = yPos + 15;
        } else {
          xPos = xPos + 15;
        }
      } //end outer else

      dataPoints[i].update(xPos, yPos);
      finalHeight = yPos;
    } //for

    document.querySelector("#childOne").style.height = `${finalHeight + 20}px`;
  } //function

  /*****************DISPLAY IN CIRCUlAR PATTERN:: <ONE>******************************/
  function displayInCirclularPattern(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    //for circle drawing
    let angle = 0;
    const stage = document.querySelector("#childOne");
    const wrapper = document.querySelector("#parent-wrapper");
    const wrapperBounds = wrapper.getBoundingClientRect();
    const stageBounds = stage.getBoundingClientRect();
    let centerX = wrapperBounds.left + wrapperBounds.width / 2 - stageBounds.left;

    let scalar = 300;
    let yHeight = 650;
    let centerY = yHeight / 2;

    let resultSet = resultOBj.results;
    let coloredMoods = {};

    let possibleMoods = resultOBj.moods;
    let possibleColors = [
      "rgba(0, 64, 255,.5)",
      "rgba(26, 83, 255,.5)",
      "rgba(51, 102, 255,.7)",
      "rgba(51, 102, 255,.4)",
      "rgba(77, 121,255,.6)",
      "rgba(102, 140, 255,.6)",
      "rgba(128, 159, 255,.4)",
      "rgba(153, 179, 255,.3)",
      "rgba(179, 198, 255,.6)",
      "rgba(204, 217, 255,.4)",
    ];

    for (let i = 0; i < possibleMoods.length; i++) {
      coloredMoods[possibleMoods[i]] = possibleColors[i];
    }

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(0, 26, 102,1)";
    description.textContent = "BY AFTER MOOD";
    description.style.color = "rgba(0, 64, 255,.5)";

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the day ...
          coloredMoods[resultSet[i].after_mood],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );
      /*** circle drawing ***/
      xPos = Math.sin(angle) * scalar + centerX;
      yPos = Math.cos(angle) * scalar + centerY;
      angle += 0.13;

      if (angle > 2 * Math.PI) {
        angle = 0;
        scalar -= 20;
      }
      dataPoints[i].update(xPos, yPos);
    } //for

    document.querySelector("#childOne").style.height = `${yHeight}px`;
  } //function
  function display3(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    //for circle drawing
    let angle = 0;
    let centerX = window.innerWidth / 2;
    let centerY = 350;

    let scalar = 300;
    let yHeight = Math.cos(angle) * scalar + centerY;

    let resultSet = resultOBj.results;
    let coloredMoods = {};

    let possibleMoods = resultOBj.moods;
    let possibleColors = [
      "rgba(201, 215, 255, 0.5)",
      "rgba(255, 242, 211, 0.5)",
      "rgba(255, 255, 255, 0.7)",
      "rgba(121, 121, 121, 0.4)",
      "rgba(255, 243, 233, 0.6)",
      "rgba(255, 255, 255, 0.6)",
      "rgba(89, 89, 89, 0.4)",
      "rgba(97, 97, 97, 0.3)",
      "rgba(179, 198, 255,.6)",
      "rgba(204, 217, 255,.4)",
    ];

    for (let i = 0; i < possibleMoods.length; i++) {
      coloredMoods[possibleMoods[i]] = possibleColors[i];
    }
    document.querySelector("#parent-wrapper").style.background =
      "rgb(0, 0, 0)";
    description.textContent = "Warped mood";
    description.style.color = "rgba(116, 117, 122, 0.5)";

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the day ...
          coloredMoods[resultSet[i].after_mood],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );
      /*** circle drawing with some fazaz ***/
      let wob = Math.sin(i * 0.65) * 45 + Math.cos(i * 0.19) * 35;
      let wAngle = angle + Math.sin(angle * 4) * 0.22;
      let wRadius = scalar + Math.sin(angle * 5) * 60 + Math.cos(angle * 9) * 24 + wob;
      xPos = Math.cos(wAngle) * wRadius + centerX;
      yPos = Math.sin(wAngle) * wRadius * 0.65 + centerY + Math.sin(i * 0.8) * 35;
      angle += 0.13;

      if (angle > 1.5 * 3 / 0.5) {
        angle = 2;
        scalar -= 20;
      }
      dataPoints[i].update(xPos, yPos);
    } //for

    document.querySelector("#childOne").style.height = `${yHeight}px`; // to fix height

  }

  function display4(resultObj) {
    dataPoints = [];
    let finalHeight = 0;
    const stage = document.querySelector("#childOne");
    const resultSet = resultObj.results;
    document.querySelector("#parent-wrapper").style.background =
      "rgba(51, 153, 102, 1)";
    description.textContent = "all by rainbow";
    description.style.color = "rgb(236, 255, 184)";


    // colors of the rainbow (:
    let rainbow = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];
    let coloredEvents = {};
    let colorIndex = 0;
    for (let i = 0; i < resultSet.length; i++) {
      let eventName = resultSet[i].event_name;
      if (coloredEvents[eventName] === undefined) {
        coloredEvents[eventName] = rainbow[colorIndex % rainbow.length];
        colorIndex++;
      }
    }

    let offsetX = 20;
    let offsetY = 150;
    let currentGroup = resultSet[0].event_name;
    let xPos = offsetX;
    let yPos = offsetY;

    resultSet.forEach((entry, index) => {
      const point = new myDataPoint(
        entry.dataId,
        entry.day,
        entry.weather,
        entry.start_mood,
        entry.after_mood,
        entry.after_mood_strength,
        entry.event_affect_strength,
        entry.event_name,
        coloredEvents[entry.event_name],
        stage,
        "point_two"
      );


      //pos
      if (entry.event_name !== currentGroup) {
        currentGroup = entry.event_name;
        offsetX += 150;
        offsetY = 150;
        xPos = offsetX;
        yPos = offsetY;
      } else if (index % 10 === 0 && index !== 0) {
        xPos = offsetX;
        yPos += 15;
      } else {
        xPos += 15;
      }

      point.update(xPos, yPos);
      dataPoints.push(point);
      finalHeight = yPos;
    });

    stage.style.height = `${finalHeight + 20}px`;
  }

  function display5(resultObj) {
    dataPoints = [];
    const stage = document.querySelector("#childOne");
    const wrapper = document.querySelector("#parent-wrapper");
    const results = resultObj.results;
    wrapper.style.background = "rgb(247, 206, 206)";
    description.textContent = "monday blue : tuesday orange";
    description.style.color = "rgb(0, 0, 0)";

    if (results.length === 0) {
      stage.style.height = "200px";
      return;
    }
    // centering
    const wrapperBounds = wrapper.getBoundingClientRect();
    const stageBounds = stage.getBoundingClientRect();
    const centerX =
      wrapperBounds.left + wrapperBounds.width / 2 - stageBounds.left;
    const columnOffset = Math.min(150, wrapperBounds.width / 4);
    const entriesByDay = {
      Monday: [],
      Tuesday: []
    };

    results.forEach((entry) => {
      entriesByDay[entry.day].push(entry);
    });

    let rows = 0;
    for (let dayIndex = 0; dayIndex < resultObj.days.length; dayIndex++) {
      let day = resultObj.days[dayIndex];
      let entries = entriesByDay[day];
      entries.sort((a, b) => a.dataId - b.dataId);

      let groupRows = Math.ceil(entries.length / 10);
      if (groupRows > rows) {
        rows = groupRows;
      }
      let dayOffset;
      let color;
      if (day === "Monday") { dayOffset = -columnOffset; color = "#4267c7"; } else { dayOffset = columnOffset; color = "#ed9852"; }

      entries.forEach((entry, index) => {
        const point = new myDataPoint(
          entry.dataId,
          entry.day,
          entry.weather,
          entry.start_mood,
          entry.after_mood,
          entry.after_mood_strength,
          entry.event_affect_strength,
          entry.event_name,
          color,
          stage,
          "point_two"
        );
        point.update(
          centerX + dayOffset + ((index % 10) - 4.5) * 12,
          45 + Math.floor(index / 10) * 15
        );
        dataPoints.push(point);
      });
    }

    stage.style.height = `${rows * 15 + 70}px`;
  }

  function display6(resultObj) {
    dataPoints = [];
    const stage = document.querySelector("#childOne");
    const wrapper = document.querySelector("#parent-wrapper");
    const results = resultObj.results;
    const height = 650;
    stage.style.height = `${height}px`;
    wrapper.style.background = "rgb(156, 214, 253)";
    description.textContent = "negative mood bowtie";
    description.style.color = "rgb(85, 67, 125)";

    if (results.length === 0) {
      stage.style.height = "200px";
      return;
    }

    const wrapperBounds = wrapper.getBoundingClientRect();
    const stageBounds = stage.getBoundingClientRect();
    const centerX =
      wrapperBounds.left + wrapperBounds.width / 2 - stageBounds.left;
    const weatherList = resultObj.weather;
    const weatherColors = [
      "red", "orange", "yellow", "green",
    ];


    const colorsByWeather = {};
    for (let i = 0; i < weatherList.length; i++) {
      colorsByWeather[weatherList[i]] =
        weatherColors[i % weatherColors.length];
    }

    const centerY = height / 2;

    for (let i = 0; i < results.length; i++) {
      const entry = results[i];

      // random stuff for shape
      const angle = i * 2.8;
      const fill = Math.sqrt((i % 100) / 50);
      const edge = 150 + Math.cos(angle * 2) * 100;
      const radius = edge * fill;


      const point = new myDataPoint(
        entry.dataId,
        entry.day,
        entry.weather,
        entry.start_mood,
        entry.after_mood,
        entry.after_mood_strength,
        entry.event_affect_strength,
        entry.event_name,
        colorsByWeather[entry.weather],
        stage,
        "point_two"
      );

      point.update(
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius
      );
      dataPoints.push(point);
    }
  }

  /*****************DISPLAY AS DEFAULT GRID :: AT ONLOAD ******************************/
  function displayAsDefault(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    const NUM_COLS = 50;
    const CELL_SIZE = 20;
    let coloredDays = {};
    let resultSet = resultOBj.results;
    possibleDays = resultOBj.days;
    /*
  1: get the array of days (the second entry in the resultOBj)
  2: for each possible day (7)  - create a key value pair -> day: color and put in the
  coloredDays object
  */
    console.log(possibleDays);
    let possibleColors = [
      "rgb(255, 102, 153)",
      "rgb(255, 77, 136)",
      "rgb(255, 51, 119)",
      "rgb(255, 26, 102)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
    ];

    for (let i = 0; i < possibleDays.length; i++) {
      coloredDays[possibleDays[i]] = possibleColors[i];
    }
    /* for through each result
    1: create a new MyDataPoint object and pass the properties from the db result entry to the object constructor
    2: set the color using the coloredDays object associated with the resultSet[i].day
    3:  put into the dataPoints array.
    **/
    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(255,0,0,.4)";
    description.textContent = "DEfAULT CASE";
    description.style.color = "rgb(255, 0, 85)";

    //last  element is the helper array...
    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].evnet_name,
          //map to the day ...
          coloredDays[resultSet[i].day],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point"
        )
      );

      /** this code is rather brittle - but does the job for now .. draw a grid of data points ..
//*** drawing a grid ****/
      if (i % NUM_COLS === 0) {
        //reset x and inc y (go to next row)
        xPos = 0;
        yPos += CELL_SIZE;
      } else {
        //just move along in the column
        xPos += CELL_SIZE;
      }
      //update the position of the data point...
      dataPoints[i].update(xPos, yPos);
    } //for
    document.querySelector("#childOne").style.height = `${yPos + CELL_SIZE}px`;
  } //function

  /***********************************************/
};
