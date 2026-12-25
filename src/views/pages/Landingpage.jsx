// import React, { useEffect, useState, useCallback } from "react";
// import $ from "jquery"; // Ensure jQuery is installed
// import logo from "../../assets/images/logo.png";
// import certificate from "../../assets/documents/certificate.png";
// import newspaper1 from "../../assets/documents/newspaper1.png";
// import newspaper2 from "../../assets/documents/newspaper2.jpg";
// import newspaper3 from "../../assets/documents/newspaper3.png";
// import newspaper4 from "../../assets/documents/newspaper4.png";
// import newspaper5 from "../../assets/documents/newspaper5.png";
// import newspaper6 from "../../assets/documents/newspaper6.png";

// import "../../scss/landing.css";
// import Login from "./login/Login";
// // import CustomPage from "./CustomPage";

// const Landingpage = () => {
//   const banners = [logo, certificate, newspaper1, newspaper2, newspaper3, newspaper4, newspaper5, newspaper6]; // List of banners
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [scrolly, setScrolly] = useState(window.scrollY);
//   let intervalId;
//   let scrolled = false;
//   useEffect(() => {
//     const handleScroll = () => {
//       if (window.scrollY <= 10) {
//         document.querySelector("header").classList.add("scrolled");
//         // document.querySelector("section").classList.add("visible");
//         document.getElementsByClassName('contactus')[0].style.display = 'none';
//         document.getElementsByClassName('aboutus')[0].style.display = 'none';
//         document.querySelector("nav").style.display = 'none';
//         document.getElementsByClassName('dots')[0].style.display = 'none';
//         document.getElementsByClassName('logo')[0].style.position = 'absolute';
//         document.getElementsByClassName('logo')[0].style.left = '10px';
//         document.getElementsByClassName('tophead')[0].style.display = 'block';
//         document.getElementsByClassName('headlogo')[0].style.display = 'none'



//         if (window.innerWidth < 768) {
//             if(window.scrollY <10 || window.scrollY==0){
//             document.getElementsByClassName("headlogo")[0].style.display = "block";
//           } else {
//             document.getElementsByClassName("headlogo")[0].style.display = "none";
//           }
//         }




//         scrolled = true;
//       } else {
//         document.querySelector("header").classList.remove("scrolled");
//         document.querySelector("section").classList.remove("visible");
//         document.getElementsByClassName('contactus')[0].style.display = 'block'
//         document.getElementsByClassName('aboutus')[0].style.display = 'block'
//         document.getElementsByClassName('dots')[0].style.display = 'flex';
//         document.querySelector("nav").style.display = 'block';
//         document.getElementsByClassName('tophead')[0].style.display = 'none'





//         // setScrolled(true);

//       }

//     };

//     window.addEventListener("scroll", handleScroll);

//     return () => {
//       window.removeEventListener("scroll", handleScroll);
//     };




//   }, []);



//   useEffect(() => {
//     startCarousel();
//     return () => clearInterval(intervalId);
//   }, [currentIndex]);

//   const startCarousel = () => {
//     intervalId = setInterval(() => {
//       setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
//     }, 3000);
//   };

//   // const pauseCarousel = () => clearInterval(intervalId);
//   // const resumeCarousel = () => startCarousel();

//   // Manually go to specific slide when dot is clicked
//   const goToSlide = (index) => {
//     clearInterval(intervalId);
//     setCurrentIndex(index);
//     startCarousel();
//   };


//   // Function to go to the previous slide
//   const prevSlide = (e) => {
//     e.preventDefault();
//     e.stopPropagation();

//     setCurrentIndex((prevIndex) =>

//       prevIndex === 0 ? banners.length - 1 : prevIndex - 1
//     );
//     console.log("currentindex", currentIndex)

//     console.log("banner.length", banners.length - 1)
//     console.log("scroll", scrolly)
//   };

//   // Function to go to the next slide
//   const nextSlide = (e) => {
//     e.preventDefault();
//     e.stopPropagation();

//     setCurrentIndex((prevIndex) =>
//       prevIndex === banners.length - 1 ? 0 : prevIndex + 1

//     );
//     console.log("currentindex", currentIndex)

//     console.log("banner.length", banners.length - 1)
//     console.log("scroll", scrolly)
//   };

//   // const nextSlide = useCallback(() => {
//   //   setCurrentIndex((prevIndex) =>
//   //     prevIndex === banners.length - 1 ? 0 : prevIndex + 1
//   //   );
//   //   console.log("currentindex",currentIndex)

//   //   console.log( "banner.length",banners.length - 1)
//   //   console.log("scroll",scrolly)
//   // }, []);

//   // const prevSlide = useCallback(() => {
//   //   setCurrentIndex((prevIndex) =>
//   //     prevIndex === 0 ? banners.length - 1 : prevIndex - 1
//   //   );
//   //   console.log("currentindex",currentIndex)

//   //   console.log( "banner.length",banners.length - 1)
//   //   console.log("scroll",scrolly)
//   // }, []);

//   return (
//     <div>
//       <header>
//       <h2 className="tophead" >Welcome to Aarogyadoot</h2>
//         {/* <img src={logo} className="banner" alt="background" /> */}
//         <nav>

//           <ul>
//              <li>        <img src={logo} className="headlogo" alt="background" />
//              </li>
//             <li><a href="#logincomponent" className="active">About Us</a></li>
//             {/* <li><a href="#">Login</a></li> */}
//             <li><a href="#">Login/Register</a></li>
//             {/* <li><a href="#"></a></li> */}
//             {/* <li><a href="#">Portfolio</a></li> */}


//           </ul>

//         </nav>


//         <div className='aboutus'>
//         <h2
//   style={{
//     background: "linear-gradient(45deg, #e67817, #0093dd)",
//     padding: "2px 5px",
//     color: "white",
//     textAlign: "center",
//     borderRadius: "5px",
//     display: "inline-block",
//   }}
// >
//   Welcome to Aarogyadoot
// </h2>
//           <p>
//             Aarogyadoot is a dedicated medical organization committed to providing healthcare support and assistance to those in need.

//             We bridge the gap between patients and quality healthcare by offering timely medical aid, guidance, and resources.

//             Our mission is to ensure proper medical care for everyone, regardless of financial background.

//             Together, we can create a healthier future!
//           </p>

//         </div>
//         <div className="banner-container">
//           {/* <button className="prev-arrow" onClick={prevSlide}>
//             &#10094;
//           </button> */}

// <div className="dots">
//             {banners.map((_, index) => (
//               <span
//                 key={index}
//                 className={`dot ${index === currentIndex ? "active" : ""}`}
//                 onClick={() => goToSlide(index)}
//               ></span>
//             ))}
//           </div>

//           <img
//             src={banners[currentIndex]}
//             className="banner"
//             alt="background"
//           // onMouseEnter={pauseCarousel}
//           // onMouseLeave={resumeCarousel}
//           />
//           {/* <button className="next-arrow" onClick={nextSlide}>
//             &#10095;
//           </button> */}

//         </div>


//         {/* <h5 className="col-6">Welcome to Aarogyadoot</h5> */}
//         <a href="#" className="logo">
//           <img src={logo} alt="logo" />
//         </a>

//         {/* <nav>
//           <ul>
//             <li><a href="#logincomponent" className="active">About Us</a></li> */}
//         {/* <li><a href="#">Login</a></li> */}
//         {/* <li><a href="#">Login/Register</a></li>
//             <li><a href="#"></a></li> */}
//         {/* <li><a href="#">Portfolio</a></li> */}

//         {/* <li><a href="#"></a></li>
//           </ul>
//         </nav> */}
//         {/* <CustomPage/> */}
//         <div className="contactus">
//         <h2
//   style={{
//     background: "linear-gradient(45deg, #e67817, #0093dd)",
//     padding: "5px 10px",
//     color: "white",
//     textAlign: "center",
//     borderRadius: "8px",
//     display: "inline-block",
//   }}
// >
//   Contact Us
// </h2>
// <p>
//   <strong>Email:</strong> 
//   <a 
//     href="mailto:admin@aarogyadoot.com" 
//     style={{ color: "#ccc", textDecoration: "none" }}
//   >
//     admin@aarogyadoot.com
//   </a>
// </p>
//           <p><strong>Address:</strong><br></br> Front of Vardhaman Bhawan, near old S.P. Office, Akola</p>
//           <p><strong>Contact:</strong><br></br> K.D. Sir</p>
//           <p><strong>Mobile No.:</strong><br></br> <a href="tel:9146661259" style={{color:'#ccc'}}>9146661259</a></p>
//           <p><strong>Office No.:</strong><br></br>
//             <a href="tel:7030515891" style={{color:'#ccc'}} >7030515891</a> /
//             <a href="tel:7030515892" style={{color:'#ccc'}}>92</a> /
//             <a href="tel:7030515893" style={{color:'#ccc'}}>93</a> /
//             <a href="tel:7030515894" style={{color:'#ccc'}}>94</a>
//           </p>

//         </div>
//       </header>
//       <section >
//         <div className="logincomponent" style={{ height: '50px' }}></div>
//         <div id="logincomponent">
//           <Login />
//         </div>

//       </section>
//     </div>
//   );
// };


import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Bell, User, Calendar, Video, FileText, Droplet, Plus, Building, Stethoscope, Users, Phone, Menu, X } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import {
  FaYoutube,
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
} from "react-icons/fa6";

// Gallery data - Update with your actual work images
const defaultOurWorksImages = [
  {
    id: 1,
    image: 'https://i.ibb.co/LD3mcMyT/Apps-QR-code.jpg',
    title: 'Health Camp - January 2024',
    category: 'Health Camp'
  },
  {
    id: 2,
    image: 'https://i.ibb.co/bZrgtW8/IMG-20251202-WA0067.jpg',
    title: 'Community Service Drive',
    category: 'Community'
  },
  {
    id: 3,
    image: 'https://i.ibb.co/fzvhyKMq/IMG-20251203-WA0024.jpg',
    title: 'Hospital Partnership',
    category: 'Partnerships'
  },
  {
    id: 4,
    image: 'https://i.ibb.co/DgYNdBh8/IMG-20251220-WA0006.jpg',
    title: 'Health Awareness Program',
    category: 'Awareness'
  },
  {
    id: 5,
    image: 'https://i.ibb.co/3Y8kqMnr/IMG-20251222-WA0006.jpg',
    title: 'Staff Training Session',
    category: 'Training'
  },
  {
    id: 6,
    image: 'https://i.ibb.co/wZ317Jmw/IMG-20251222-WA0009.jpg',
    title: 'Medical Camp - February 2024',
    category: 'Health Camp'
  },
  {
    id: 7,
    image: 'https://i.ibb.co/tpBKrKg2/IMG-20251218-WA0022.jpg',
    title: 'Emergency Relief Program',
    category: 'Relief'
  },
  {
    id: 8,
    image: 'https://i.ibb.co/JWp8bgDF/IMG-20251219-WA0001.jpg',
    title: 'Patient Care Initiative',
    category: 'Healthcare'
  },
  {
    id: 9,
    image: 'https://i.ibb.co/MDJGks91/IMG-20251202-WA0076.jpg',
    title: 'Technology Implementation',
    category: 'Technology'
  },
  {
    id: 10,
    image: 'https://i.ibb.co/23wVmFGX/IMG-20251202-WA0151.jpg',
    title: 'Team Building Event',
    category: 'Events'
  }
];

const defaultAdvertisementImages = [
  { id: 1, image_url: 'https://i.ibb.co/HfYPZ4BV/Whats-App-Image-2025-12-30-at-12-12-53-PM.jpg', title: 'Medical Services' },
  { id: 2, image_url: 'https://i.ibb.co/S4ZNzW2f/aurangabad-advr.jpg', title: 'Health Camp' },
  { id: 3, image_url: 'https://i.ibb.co/gLTkR4DY/ngp-advr.jpg', title: 'Medicine Offer' },
  { id: 4, image_url: 'https://i.ibb.co/MxSjz1s2/nashik-advr.jpg', title: 'Lab Tests' },
  { id: 5, image_url: 'https://i.ibb.co/MxD6GYVM/pune-advr.jpg', title: 'Lab Tests' },
  { id: 6, image_url: 'https://i.ibb.co/xKWFXPD4/kokan-advr.jpg', title: 'Lab Tests' },
  { id: 7, image_url: 'https://i.ibb.co/whr9MWz2/Affordable-health-support-for-families.png', title: 'Lab Tests' },
  { id: 8, image_url: 'https://i.ibb.co/3J8tgLV/Affordable-healthcare-for-Indian-families.png', title: 'Lab Tests' },
  { id: 9, image_url: 'https://i.ibb.co/S4SJhNmD/Affordable-healthcare-for-every-family.png', title: 'Lab Tests' },
];


// Translation object
const translations = {
  English: {
    companyName: "Aarogya Doot",
    searchPlaceholder: "How can we help you today",
    healthDashboard: "Health Dashboard",
    upcomingFiling: "Upcoming filing",
    steps: "Steps 2000/10000",
    videoConsult: "Video Consult",
    medication: "Medication: Refinade",
    practitioners: "Practitioners",
    appointments: "Appointments",
    findDoctors: "Find Doctors",
    bloodBank: "Blood Bank",
    medicines: "Medicines",
    quickActions: "Quick Actions",
    bookAppointment: "Book Appointment",
    aiDoctor: "AI Doctor",
    compare: "Compare",
    healthCamps: "Health Camps",
    notification: "Notification",
    customerSupport: "Customer Support",
    userRegistration: "User Registration",
    newUserRegistration: "New User Registration",
    vendorRegistration: "Vendor Registration",
    memberRegistration: "Member Registration",
    quickLogin: "Quick Login",
    mobileNumber: "Mobile number",
    password: "Password",
    proceed: "Proceed",
    hospitalPathology: "Hospital Pathology",
    servicesAvailable: "Services Available",
    connectHealthcare: "Connect with healthcare providers",
    partnerHospital: "Partner Hospital",
    professionalServices: "Professional Services",
    emergencyServices: "Emergency Services",
    allOPD: "All OPD Appointments",
    hospitalAppointments: "Hospital Appointments",
    pathologyAppointments: "Pathology Appointments",
    imagingServices: "Imaging Services",
    specialtyAppointments: "Specialty Appointments",
    emergencySupport: "24/7 Emergency Support",
    login: "Login",
    camps: "Camps",
    aboutUsTitle: "About Us",
    adTitle: "Now Hiring – Join Our Health Mission",
    keyBenefitsTitle: "Key Benefits",
    ourLocation: "📍 Our Location",
    locationAddress: "Arogya Doot Organization, Near Raut Hospital, Durga Chowk, Akola.",
    keyBenefits: [
      {
        title: "10% Discount on OPD Consultation",
        desc: "Get instant discount on regular doctor visits."
      },
      {
        title: "10% Direct Discount on Hospital Admission",
        desc: "Save on hospital bills during admission."
      },
      {
        title: "10% Discount on Blood Tests & Lab Services",
        desc: "Discounts on routine and special diagnostic tests."
      },
      {
        title: "Online OPD Consultation",
        desc: "Consult doctors from home via video call."
      },
      {
        title: "Routine Health Checkups for Children",
        desc: "Special healthcare services for kids."
      },
      {
        title: "10% Discount on Ambulance Services",
        desc: "Quick support during emergency situations."
      },
      {
        title: "10–15% Discount on Full Body Checkup",
        desc: "Affordable annual health checkups."
      },
      {
        title: "Home Healthcare Services",
        desc: "Doctor, nurse, and ward boy services at home."
      },
      {
        title: "Blood Donor Network & Emergency Blood Support",
        desc: "Easy access to blood during emergencies."
      }
    ]


  },
  Hindi: {
    companyName: "आरोग्य दूत",
    searchPlaceholder: "आज हम आपकी कैसे मदद कर सकते हैं",
    healthDashboard: "स्वास्थ्य डैशबोर्ड",
    upcomingFiling: "आगामी फाइलिंग",
    steps: "कदम 2000/10000",
    videoConsult: "वीडियो परामर्श",
    medication: "दवा: रेफिनेड",
    practitioners: "चिकित्सक",
    appointments: "नियुक्तियाँ",
    findDoctors: "डॉक्टर खोजें",
    bloodBank: "रक्त बैंक",
    medicines: "दवाइयाँ",
    quickActions: "त्वरित क्रियाएं",
    bookAppointment: "अपॉइंटमेंट बुक करें",
    aiDoctor: "एआई डॉक्टर",
    compare: "तुलना करें",
    healthCamps: "स्वास्थ्य शिविर",
    notification: "सूचना",
    customerSupport: "ग्राहक सहायता",
    userRegistration: "उपयोगकर्ता पंजीकरण",
    newUserRegistration: "नया उपयोगकर्ता पंजीकरण",
    vendorRegistration: "विक्रेता पंजीकरण",
    memberRegistration: "सदस्य पंजीकरण",
    quickLogin: "त्वरित लॉगिन",
    mobileNumber: "मोबाइल नंबर",
    password: "पासवर्ड",
    proceed: "आगे बढ़ें",
    hospitalPathology: "अस्पताल पैथोलॉजी",
    servicesAvailable: "सेवाएं उपलब्ध",
    connectHealthcare: "स्वास्थ्य सेवा प्रदाताओं से जुड़ें",
    partnerHospital: "साझेदार अस्पताल",
    professionalServices: "पेशेवर सेवाएं",
    emergencyServices: "आपातकालीन सेवाएं",
    allOPD: "सभी ओपीडी अपॉइंटमेंट",
    hospitalAppointments: "अस्पताल अपॉइंटमेंट",
    pathologyAppointments: "पैथोलॉजी अपॉइंटमेंट",
    imagingServices: "इमेजिंग सेवाएं",
    specialtyAppointments: "विशेषता अपॉइंटमेंट",
    emergencySupport: "24/7 आपातकालीन सहायता",
    login: "लॉगिन",
    camps: "शिविर",
    adTitle: "अब भर्ती जारी है – हमारे स्वास्थ्य मिशन से जुड़ें",
    aboutUsTitle: "हमारे बारे में",
    keyBenefitsTitle: "मुख्य फायदे",
    ourLocation: "📍 हमारा स्थान",
    locationAddress: "आरोग्य दूत संगठन, राउत हॉस्पिटल के पास, दुर्गा चौक, अकोला।",
    keyBenefits: [
      {
        title: "ओपीडी तपासणीवर 10% सवलत",
        desc: "नियमित डॉक्टर तपासणीवर त्वरित सवलत."
      },
      {
        title: "रुग्णालयात भरतीसाठी 10% थेट सवलत",
        desc: "रुग्णालय खर्चात बचत."
      },
      {
        title: "ब्लड टेस्ट व लॅब सेवांवर 10% सवलत",
        desc: "सर्व प्रकारच्या तपासण्यांवर सवलत."
      },
      {
        title: "ऑनलाइन ओपीडी सल्ला",
        desc: "घरी बसून व्हिडिओ कॉलद्वारे सल्ला."
      },
      {
        title: "लहान मुलांची नियमित तपासणी",
        desc: "मुलांच्या आरोग्यासाठी विशेष सुविधा."
      },
      {
        title: "रुग्णवाहिका सेवेत 10% सवलत",
        desc: "आपत्कालीन परिस्थितीत त्वरित मदत."
      },
      {
        title: "पूर्ण बॉडी चेकअपवर 10–15% सवलत",
        desc: "वार्षिक आरोग्य तपासणी किफायतशीर दरात."
      },
      {
        title: "घरपोच आरोग्य सेवा",
        desc: "डॉक्टर, नर्स व वॉर्ड बॉय सेवा."
      },
      {
        title: "ब्लड डोनर यादी व मोफत रक्त सेवा",
        desc: "आपत्कालीन वेळी रक्त सहज उपलब्ध."
      }
    ]

  },
  Marathi: {
    companyName: "आरोग्य दूत",
    searchPlaceholder: "आज आम्ही तुम्हाला कशी मदत करू शकतो",
    healthDashboard: "आरोग्य डॅशबोर्ड",
    upcomingFiling: "आगामी फाइलिंग",
    steps: "पावले 2000/10000",
    videoConsult: "व्हिडिओ सल्ला",
    medication: "औषध: रेफिनेड",
    practitioners: "वैद्य",
    appointments: "भेटी",
    findDoctors: "डॉक्टर शोधा",
    bloodBank: "रक्त बँक",
    medicines: "औषधे",
    quickActions: "द्रुत क्रिया",
    bookAppointment: "भेट बुक करा",
    aiDoctor: "एआय डॉक्टर",
    compare: "तुलना करा",
    healthCamps: "आरोग्य शिबिरे",
    notification: "सूचना",
    customerSupport: "ग्राहक सेवा",
    userRegistration: "वापरकर्ता नोंदणी",
    newUserRegistration: "नवीन वापरकर्ता नोंदणी",
    vendorRegistration: "विक्रेता नोंदणी",
    memberRegistration: "सदस्य नोंदणी",
    quickLogin: "द्रुत लॉगिन",
    mobileNumber: "मोबाइल नंबर",
    password: "पासवर्ड",
    proceed: "पुढे जा",
    hospitalPathology: "हॉस्पिटल पॅथॉलॉजी",
    servicesAvailable: "सेवा उपलब्ध",
    connectHealthcare: "आरोग्य सेवा प्रदात्यांशी कनेक्ट करा",
    partnerHospital: "भागीदार हॉस्पिटल",
    professionalServices: "व्यावसायिक सेवा",
    emergencyServices: "आपत्कालीन सेवा",
    allOPD: "सर्व ओपीडी भेटी",
    hospitalAppointments: "हॉस्पिटल भेटी",
    pathologyAppointments: "पॅथॉलॉजी भेटी",
    imagingServices: "इमेजिंग सेवा",
    specialtyAppointments: "विशेष भेटी",
    emergencySupport: "24/7 आपत्कालीन सहाय्य",
    login: "लॉगिन",
    camps: "शिबिरे",
    adTitle: "आता भरती सुरू आहे – आमच्या आरोग्य मिशनमध्ये सामील व्हा",
    aboutUsTitle: "आमच्याबद्दल",
    keyBenefitsTitle: "मुख्य फायदे",
    ourLocation: "📍 आमचे स्थान",
    locationAddress: "आरोग्य दूत संस्था, राउत हॉस्पिटल जवळ, दुर्गा चौक, अकोला।",
keyBenefits: [
  {
    title: "ओपीडी तपासणीवर 10% सवलत",
    desc: "नियमित डॉक्टर तपासणीवर त्वरित सवलत."
  },
  {
    title: "रुग्णालयात भरतीसाठी 10% थेट सवलत",
    desc: "रुग्णालय खर्चात बचत."
  },
  {
    title: "ब्लड टेस्ट व लॅब सेवांवर 10% सवलत",
    desc: "सर्व तपासण्यांवर सवलत."
  },
  {
    title: "ऑनलाइन ओपीडी सल्ला",
    desc: "घरबसल्या व्हिडिओ कॉलद्वारे सल्ला."
  },
  {
    title: "लहान मुलांची नियमित तपासणी",
    desc: "मुलांच्या आरोग्यासाठी विशेष सेवा."
  },
  {
    title: "रुग्णवाहिका सेवेत 10% सवलत",
    desc: "आपत्कालीन परिस्थितीत त्वरित मदत."
  },
  {
    title: "पूर्ण बॉडी चेकअपवर 10–15% सवलत",
    desc: "वार्षिक आरोग्य तपासणी सवलतीत."
  },
  {
    title: "घरपोच आरोग्य सेवा",
    desc: "डॉक्टर, नर्स व वॉर्ड बॉय सेवा."
  },
  {
    title: "ब्लड डोनर नेटवर्क व रक्त सेवा",
    desc: "आपत्कालीन वेळी रक्त सहज उपलब्ध."
  }
]

  }
};

export default function AarogyaDootDashboard() {
  const navigate = useNavigate();
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginMobile, setLoginMobile] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [advertisementImages, setAdvertisementImages] = useState(defaultAdvertisementImages);
  const [ourWorksImages, setOurWorksImages] = useState(defaultOurWorksImages);

  const t = translations[selectedLanguage];

  useEffect(() => {
    const loadAdvertisements = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}advertisements.php`, {
          params: { action: 'list', section: 'advertisement' },
        });
        const ads = response.data.ads || [];
        if (ads.length > 0) {
          setAdvertisementImages(ads);
        }
      } catch (error) {
        setAdvertisementImages(defaultAdvertisementImages);
      }
    };

    const loadOurWorksImages = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}advertisements.php`, {
          params: { action: 'list', section: 'our_works' },
        });
        const works = response.data.ads || [];
        if (works.length > 0) {
          setOurWorksImages(works);
        }
      } catch (error) {
        setOurWorksImages(defaultOurWorksImages);
      }
    };

    loadAdvertisements();
    loadOurWorksImages();
  }, []);

  const handleProcess = () => {
    const cleaned = loginMobile.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!loginPassword || loginPassword.length < 1) {
      alert('Please enter your password');
      return;
    }
    alert(`Logging in with ${cleaned}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white shadow-sm px-4 md:px-6 py-3 md:py-4">
        <div className="flex justify-between items-center">
          {/* Company Logo */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-5 h-5 md:w-7 md:h-7 text-white" />
            </div> */}
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src="https://i.ibb.co/QsdvHFC/logo-CPsj-Jct-B.png" // or a URL
                alt="Company profile"
                className="w-full h-full object-cover"
              />
            </div>

            <h1 className="text-xl md:text-3xl font-bold">
              <span className="text-blue-900">{t.companyName.split(' ')[0]}</span>
              <span className="text-orange-500"> {t.companyName.split(' ')[1]}</span>
            </h1>
          </div>

          {/* Right Header - Desktop */}
          <div className="hidden md:flex items-center gap-4">
            <Search className="w-5 h-5 text-gray-600 cursor-pointer " />
            <select
              className="max-w-screen overflow-x-hidden border border-gray-300 rounded-lg px-3 text-sm h-8"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Marathi</option>
            </select>
            <Bell className="w-5 h-5 text-gray-600 cursor-pointer flex-shrink-0" />
            <button
              onClick={() => navigate('/about-us')}
              className="bg-white border border-gray-200 text-teal-700 px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-gray-50 whitespace-nowrap"
            >
              {t.aboutUsTitle}
            </button>
            <button
              onClick={() => navigate('/login')}
              className="bg-white border border-gray-200 text-teal-700 px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-gray-50 whitespace-nowrap"
            >
              {t.login}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t pt-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 mb-2">
                <Search className="w-5 h-5 text-gray-600 cursor-pointer flex-shrink-0" />
                <select
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Marathi</option>
                </select>
                <Bell className="w-5 h-5 text-gray-600 cursor-pointer flex-shrink-0" />
              </div>
              <button
                onClick={() => {
                  navigate('/about-us');
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-white border border-gray-200 px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-50 text-teal-700"
              >
                About Us
              </button>
              <button
                onClick={() => {
                  navigate('/login');
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-white border border-gray-200 px-3 py-2 rounded-md text-sm font-semibold hover:bg-gray-50 text-teal-700"
              >
                {t.login}
              </button>
            </div>
          </div>
        )}
      </header>

      <div className="flex flex-col lg:flex-row">
        {/* Left Section */}
        <div className="w-full lg:w-1/2 p-4 md:p-6">
          {/* Search Bar */}
          <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                className="flex-1 outline-none text-gray-700 text-sm md:text-base"
              />
            </div>
          </div>

          {/* Health Dashboard */}
          <div className="bg-gradient-to-br from-teal-100 to-cyan-100 rounded-xl p-4 md:p-6 shadow-lg mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">{t.healthDashboard}</h2>

            {/* Appointment Card */}
            <div className="bg-white rounded-lg p-4 mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3 md:gap-4 w-full sm:w-auto">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-teal-500 rounded-full overflow-hidden flex-shrink-0">
                  <div className="w-full h-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-lg md:text-2xl font-bold">
                    DS
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-sm md:text-base">Dr. Sharma, Cardiology</h3>
                  <p className="text-xs md:text-sm text-gray-600">Today, 2 PM</p>
                </div>
              </div>
              <div className="text-right text-sm md:text-base">
                <p className="text-xs md:text-sm font-semibold text-gray-800">{t.upcomingFiling}</p>
                <p className="text-xs md:text-sm text-gray-800">Camritjer - 8:00 AM</p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-2 md:gap-4">
              <div className="bg-white rounded-lg p-3 md:p-4 text-center">
                <div className="text-2xl md:text-3xl font-bold text-teal-600 mb-1">6%</div>
                <div className="text-xs md:text-sm text-gray-500 mb-2">20%</div>
                <div className="text-xs text-gray-700">{t.steps}</div>
              </div>
              <div className="bg-white rounded-lg p-3 md:p-4 flex flex-col items-center justify-center">
                <Users className="w-6 h-6 md:w-10 md:h-10 text-teal-600 mb-2" />
                <div className="text-xs text-gray-700 text-center">{t.videoConsult}</div>
              </div>
              <div className="bg-white rounded-lg p-3 md:p-4 flex flex-col items-center justify-center">
                <div className="w-6 h-6 md:w-10 md:h-10 text-teal-600 mb-2 flex items-center justify-center">
                  <Plus className="w-5 h-5 md:w-8 md:h-8" />
                </div>
                <div className="text-xs text-gray-700 text-center">{t.medication}</div>
              </div>
            </div>
          </div>

          {/* Users Post Carousel */}
          <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">Users Post</h2>
            <Swiper
              modules={[Autoplay]}
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
              }}
              loop={true}
              slidesPerView={1}
              breakpoints={{
                640: {
                  slidesPerView: 2,
                },
                1024: {
                  slidesPerView: 3,
                },
              }}
              spaceBetween={15}
              className="works-swiper"
            >
              {ourWorksImages.map((image, index) => (
                <SwiperSlide key={image.advertisement_id || image.id || index}>
                  <div className="relative group overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer h-48 md:h-56">
                    <img
                      src={image.image_url || image.image}
                      alt={image.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />

                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                      <p className="text-white font-semibold text-sm md:text-base line-clamp-2">
                        {image.title}
                      </p>
                      <p className="text-gray-200 text-xs md:text-sm">
                        {image.category || 'Users Post'}
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>



          {/* Appointments */}
          <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">{t.appointments}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
              <div className="text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-teal-600 rounded-full mx-auto mb-2 flex items-center justify-center flex-shrink-0">
                  <Video className="w-5 h-5 md:w-8 md:h-8 text-white" />
                </div>
                <p className="text-xs md:text-sm text-gray-700">{t.videoConsult}</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-teal-600 rounded-full mx-auto mb-2 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 md:w-8 md:h-8 text-white" />
                </div>
                <p className="text-xs md:text-sm text-gray-700">{t.findDoctors}</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-teal-600 rounded-full mx-auto mb-2 flex items-center justify-center flex-shrink-0">
                  <Droplet className="w-5 h-5 md:w-8 md:h-8 text-white" />
                </div>
                <p className="text-xs md:text-sm text-gray-700">{t.bloodBank}</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-teal-600 rounded-full mx-auto mb-2 flex items-center justify-center flex-shrink-0">
                  <Plus className="w-5 h-5 md:w-8 md:h-8 text-white" />
                </div>
                <p className="text-xs md:text-sm text-gray-700">{t.medicines}</p>
              </div>
            </div>
          </div>

          {/*Member Advertisement Carousel */}
          <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">{t.adTitle}</h2>

            <Swiper
              modules={[Autoplay]}
              autoplay={{
                delay: 4000,
                disableOnInteraction: false,
              }}
              loop={true}
              slidesPerView={1}
              breakpoints={{
                768: {
                  slidesPerView: 1,
                },
              }}
              spaceBetween={15}
              className="ads-swiper"
            >
              {advertisementImages.map((ad, index) => (
                <SwiperSlide key={ad.advertisement_id || ad.id || index}>
                  <div className="relative overflow-hidden rounded-lg bg-gray-200 h-56 md:h-80 w-full flex items-center justify-center">
                    <img
                      src={ad.image_url}
                      alt={ad.title || 'Advertisement'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full lg:w-1/2 p-4 md:p-6 bg-white lg:bg-white">
          {/* Notification & Support */}
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <button className="bg-teal-700 text-white px-4 md:px-6 py-2 rounded-lg font-semibold text-sm md:text-base whitespace-nowrap">
                {t.notification}
              </button>
              <div className="text-gray-700 text-sm md:text-base">
                <p className="font-bold">{t.customerSupport}</p>
                <p className="text-xs md:text-sm break-words">
                  <a href="tel:7030515891" style={{color: 'inherit', textDecoration: 'none', cursor: 'pointer'}}>7030515891</a>
                  {' / '}
                  <a href="tel:9146661259" style={{color: 'inherit', textDecoration: 'none', cursor: 'pointer'}}>9146661259</a>
                </p>
              </div>
            </div>
          </div>

          {/* User Registration */}
          <div className="bg-gray-50 rounded-xl p-4 md:p-6 mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">{t.userRegistration}</h2>
            <button
              onClick={() => navigate('/register?role=user')}
              className="w-full bg-white border border-gray-300 px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold mb-3 hover:bg-gray-50 transition-colors text-sm md:text-base">
              {t.newUserRegistration}
            </button>
            <button
              onClick={() => navigate('/register?role=vendor')}
              className="w-full bg-white border border-gray-300 px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold mb-3 hover:bg-gray-50 transition-colors text-sm md:text-base">
              {t.vendorRegistration}
            </button>
            <button
              onClick={() => navigate('/register?role=member')}
              className="w-full bg-white border border-gray-300 px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold mb-3 hover:bg-gray-50 transition-colors text-sm md:text-base">
              {t.memberRegistration}
            </button>

            {/* Inline Login Card */}
            {/* <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-5 mb-4">
              <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-3">{t.quickLogin}</h3>
              <div className="space-y-3">
                <input
                  type="tel"
                  value={loginMobile}
                  onChange={(e) => setLoginMobile(e.target.value)}
                  placeholder={t.mobileNumber}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm md:text-base outline-none"
                />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder={t.password}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm md:text-base outline-none"
                />
                <button
                  onClick={handleProcess}
                  className="w-full bg-teal-700 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-bold text-base md:text-lg">
                  {t.proceed}
                </button>
              </div>
            </div> */}
          </div>


          {/* key benifits */}
          <div className="bg-white rounded-xl p-4 md:p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {t.keyBenefitsTitle}
            </h2>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
              {t.keyBenefits.map((item, index) => (
                <li key={index} className="flex gap-2">
                  <span className="text-teal-600 font-bold mt-0.5">✔</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 leading-tight">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>



          {/* Emergency Services */}
          <div className="bg-gray-50 rounded-xl p-4 md:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-gray-800">Emergency Services</h2>
              <div className="w-10 h-10 md:w-12 md:h-12 bg-teal-700 rounded-full flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
            </div>
            <ul className="space-y-2 md:space-y-3">
              <li className="flex items-center gap-2 text-sm md:text-base">
                <span className="w-2 h-2 bg-teal-600 rounded-full flex-shrink-0"></span>
                <span className="text-gray-700">All OPD Appointments</span>
              </li>
              <li className="flex items-center gap-2 text-sm md:text-base">
                <span className="w-2 h-2 bg-teal-600 rounded-full flex-shrink-0"></span>
                <span className="text-gray-700">Hospital Appointments</span>
              </li>
              <li className="flex items-center gap-2 text-sm md:text-base">
                <span className="w-2 h-2 bg-teal-600 rounded-full flex-shrink-0"></span>
                <span className="text-gray-700">Pathology Appointments</span>
              </li>
              <li className="flex items-center gap-2 text-sm md:text-base">
                <span className="w-2 h-2 bg-teal-600 rounded-full flex-shrink-0"></span>
                <span className="text-gray-700">Imaging Services</span>
              </li>
              <li className="flex items-center gap-2 text-sm md:text-base">
                <span className="w-2 h-2 bg-teal-600 rounded-full flex-shrink-0"></span>
                <span className="text-gray-700">Specialty Appointments</span>
              </li>
              <li className="flex items-center gap-2 text-sm md:text-base">
                <span className="w-2 h-2 bg-teal-600 rounded-full flex-shrink-0"></span>
                <span className="text-gray-700">24/7 Emergency Support</span>
              </li>
            </ul>
          </div>

          {/* Address Section */}
          <div className="bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200 rounded-xl p-4 md:p-6 mb-4">
            <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-2">{t.ourLocation}</h3>
            <p className="text-gray-700 text-sm md:text-base leading-relaxed">
              {t.locationAddress}
            </p>
          </div>
          
          {/* Social Media Links */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-5 mb-4">
            <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-3">
              Follow Us
            </h3>

            <div className="flex items-center justify-between gap-3">
              {/* YouTube */}
              <a
                href="https://youtube.com/@aarogyadoot-ct2qr?si=g9pwoEX-TIsNrsyc"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-12 h-12 rounded-full bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition"
                aria-label="YouTube"
              >
                <FaYoutube size={20} />
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/aarogyadoot11?utm_source=qr&igsh=MXRkZTYzZzZvamNvZw%3D%3D"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-12 h-12 rounded-full bg-pink-50 text-pink-600 hover:bg-pink-600 hover:text-white transition"
                aria-label="Instagram"
              >
                <FaInstagram size={20} />
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/share/1Crsikfr1p/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                aria-label="Facebook"
              >
                <FaFacebookF size={18} />
              </a>

              {/* WhatsApp */}
              <a
                href="https://wa.me/+917030515891"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-12 h-12 rounded-full bg-green-50 text-green-600 hover:bg-green-600 hover:text-white transition"
                aria-label="WhatsApp"
              >
                <FaWhatsapp size={20} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}





