const daysGrid=document.getElementById("daysGrid");
const prevBtn=document.getElementById("prevMonth");
const nextBtn=document.getElementById("nextMonth");
const todayBtn=document.getElementById("todayBtn");
let today=new Date();

let events=[];
async function loadEvents(){
    try{
        const response=await fetch('events.json');
        events=await response.json();
        console.log(events);
    }
    catch(error){
        console.error("Error loading events:",error);
    }
}

function getDaysInMonth(year,month){
    return new Date(year,month+1,0).getDate();
}

function isOverlapping(event1, event2) {
  const start1 = parseTime(event1.start);
  const end1 = parseTime(event1.end);
  const start2 = parseTime(event2.start);
  const end2 = parseTime(event2.end);
  return start1 < end2 && start2 < end1;
}

function parseTime(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m; // convert to minutes
}

function renderdays(){
    daysGrid.innerHTML="";
    const year=today.getFullYear();
    const month=today.getMonth();
    const daysInMonth=getDaysInMonth(year,month);
    console.log(month,year,daysInMonth);
    const firstDay=new Date(year,month,1).getDay();
    console.log("First Day:",firstDay);

    document.getElementById('currentMonthYear').textContent=today.toLocaleString('default',{month:'long',year:'numeric'});

    for(let i=0;i<firstDay;i++){
        const empty=document.createElement("div");
        empty.classList.add("empty");
        daysGrid.appendChild(empty);
    }
    for(let day=1;day<=daysInMonth;day++){
        const cell=document.createElement("div");
        cell.classList.add("day");
        cell.textContent=day;

        //events for the day
        const datekey=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const dayEvents=events.filter(event=>event.date===datekey);
        //console.log("Events on",dayEvents);
        if(dayEvents.length>0){
            const list=document.createElement("ul");
            list.style.listStyle="none";
            list.style.padding="0";
            list.style.marginTop="5px";
            const visibleEvents=dayEvents.slice(0,2);
            visibleEvents.forEach((event, idx) => {
                const item = document.createElement("li");
                item.innerHTML = `<strong>${event.title}</strong><br><small>${event.start} - ${event.end}</small>`;
                item.style.fontSize = "0.8em";
                item.style.color = "white";
                item.style.marginBottom = "2px";
                item.style.padding = "2px 4px";
                item.style.borderRadius = "4px";

                // Overlap detection
                let overlapFound = false;
                for (let j = 0; j < idx; j++) {
                    if (isOverlapping(event, visibleEvents[j])) {
                    overlapFound = true;
                    break;
                    }
                }

                item.style.background = overlapFound ? "#ff7f50" : "#4d94ff";

                list.appendChild(item);
                });

            if(dayEvents.length>2){
                const moreItem=document.createElement("li");
                const remainingCount=dayEvents.length-2;
                moreItem.textContent=`+${remainingCount} more`;
                moreItem.style.fontSize="0.8em";
                moreItem.style.color="#3333ff";
                moreItem.style.cursor="pointer";
                moreItem.style.textAlign="center";
                moreItem.addEventListener('click',(e)=>{
                    const extraEvents=dayEvents.slice(2);
                    let message=`Remaining events on ${datekey}:\n`;
                    extraEvents.forEach(event=>{
                        message+=`${event.title} (${event.start} - ${event.end})\n`;
                    });
                    alert(message);
                    e.stopPropagation();
                });
                list.appendChild(moreItem);
            }
            //console.log("Day:", day, "Events found:", dayEvents.length);
            cell.appendChild(list);
        }
    
        if (day === new Date().getDate() &&month === new Date().getMonth() &&year === new Date().getFullYear()) {
        cell.style.background = "#4579c6ff";
        cell.style.fontWeight = "bold";
        }
        daysGrid.appendChild(cell);
    }
}

prevBtn.addEventListener('click',()=>{
    today.setMonth(today.getMonth()-1);
    renderdays();
});

nextBtn.addEventListener('click',()=>{
    today.setMonth(today.getMonth()+1);
    renderdays();
});

todayBtn.addEventListener('click',()=>{
    today=new Date();
    renderdays();
});
loadEvents().then(renderdays);