import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, X, ArrowLeft } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import logo from '../../assets/images/logo.png';

// First Gallery Images
const galleryOne = [
  {
    id: 1,
    image: 'https://i.ibb.co/jPSX8WHx/IMG-20251230-194543.jpg',
    title: 'Health Camp Initiative',
    description: 'Community health awareness'
  },
  {
    id: 2,
    image: 'https://i.ibb.co/TxYsyWRT/IMG-20251230-194556.jpg',
    title: 'Professional Team',
    description: 'Dedicated healthcare professionals'
  },
  {
    id: 3,
    image: 'https://i.ibb.co/whQxTdHr/IMG-20251230-194613.jpg',
    title: 'Hospital Partnership',
    description: 'Quality healthcare network'
  },
  {
    id: 4,
    image: 'https://i.ibb.co/KxRG8j5z/IMG-20251230-194625.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
  {
    id: 5,
    image: 'https://i.ibb.co/GQPD9cYN/IMG-20251230-194640.jpg',
    title: 'Modern Equipment',
    description: 'State-of-the-art facilities'
  },
    {
    id: 6,
    image: 'https://i.ibb.co/PVDdGG9/IMG-20251230-194647.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 7,
    image: 'https://i.ibb.co/v4fVJ63L/IMG-20251230-194654.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 8,
    image: 'https://i.ibb.co/v4kskPn9/IMG-20251230-194735.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 9,
    image: 'https://i.ibb.co/tPCDmxx3/IMG-20251230-194745.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 10,
    image: 'https://i.ibb.co/chbBjqJJ/IMG-20251230-194752.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 11,
    image: 'https://i.ibb.co/x882V177/IMG-20251230-194802.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 12,
    image: 'https://i.ibb.co/KjsjQGQ6/IMG-20250730-WA0032.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 13,
    image: 'https://i.ibb.co/XZB25vBn/IMG-20250801-WA0014.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 14,
    image: 'https://i.ibb.co/R4bq7Td8/IMG-20250924-WA0019.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
    {
    id: 15,
    image: 'https://i.ibb.co/tMp3PLcM/IMG-20250930-WA0053.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
  {
    id: 16,
    image: 'https://i.ibb.co/1GY1DNP1/IMG-20251014-WA0163.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  },
  {
    id: 17,
    image: 'https://i.ibb.co/Gv663KwT/Screenshot-20251230-200928-Whats-App.jpg',
    title: 'Community Service',
    description: 'Serving the underprivileged'
  }

];

// Second Gallery Images
const galleryTwo = [
  {
    id: 1,
    image: 'https://i.ibb.co/ZRSCTKfC/Marathi.jpg',
    title: 'Staff Training',
    description: 'Continuous professional development'
  },
  {
    id: 2,
    image: 'https://i.ibb.co/ksBtMMCk/Hindi.jpg',
    title: 'Patient Care Excellence',
    description: 'Compassionate healthcare delivery'
  },
  {
    id: 3,
    image: 'https://i.ibb.co/XZbQPMxS/English.jpg',
    title: 'Health Awareness Program',
    description: 'Education and prevention'
  },
  {
    id: 4,
    image: 'https://i.ibb.co/Z6XHH7Sm/Urdu.jpg',
    title: 'Emergency Response',
    description: '24/7 Emergency Support'
  },
  {
    id: 5,
    image: 'https://i.ibb.co/rf4PMHBk/Gujrati.jpg',
    title: 'Team Excellence',
    description: 'United for better healthcare'
  },
  {
    id: 6,
    image: 'https://i.ibb.co/MkR7GFNN/Bengali.jpg',
    title: 'Team Excellence',
    description: 'United for better healthcare'
  },
  {
    id: 7,
    image: 'https://i.ibb.co/V0pNCWwY/Telugu.jpg',
    title: 'Team Excellence',
    description: 'United for better healthcare'
  },
  {
    id: 8,
    image: 'https://i.ibb.co/v4zPd2CF/Kannada.jpg',
    title: 'Team Excellence',
    description: 'United for better healthcare'
  },
  {
    id: 9,
    image: 'https://i.ibb.co/bMLmpKBd/Arabic.jpg',
    title: 'Team Excellence',
    description: 'United for better healthcare'
  }
  // {
  //   id: 10,
  //   image: 'https://i.ibb.co/rf4PMHBk/Gujrati.jpg',
  //   title: 'Team Excellence',
  //   description: 'United for better healthcare'
  // }
  
];

const translations = {
  English: {
    aboutUs: "About Us",
    companyName: "Aarogya Doot",
    login: "Login",
    notification: "Notification",
    galleryTitle1: "Official Documentation Gallery",
    galleryTitle2: "Our Goal & Vision",
    companyDescription: "Aarogyadoot is a dedicated medical organization committed to providing healthcare support and assistance to those in need. We bridge the gap between patients and quality healthcare by offering timely medical aid, guidance, and resources. Our mission is to ensure proper medical care for everyone, regardless of financial background. Together, we can create a healthier future!",
    missionTitle: "Our Mission",
    missionDesc: "To provide accessible, affordable, and high-quality healthcare services to all sections of society, particularly the underprivileged.",
    visionTitle: "Our Vision",
    visionDesc: "To become a leading healthcare organization that sets benchmarks for compassionate, patient-centric medical services.",
    valuesTitle: "Our Core Values",
    value1: "Compassion - We care for every patient as family",
    value2: "Excellence - Highest standards in medical practice",
    value3: "Accessibility - Healthcare for everyone",
    value4: "Innovation - Modern solutions for healthcare"
  },
  Hindi: {
    aboutUs: "हमारे बारे में",
    companyName: "आरोग्य दूत",
    login: "लॉगिन",
    notification: "सूचना",
    galleryTitle1: "हमारी पहल और परियोजनाएं",
    galleryTitle2: "हमारी यात्रा और उपलब्धियां",
    companyDescription: "आरोग्यदूत एक समर्पित चिकित्सा संगठन है जो जरूरतमंद लोगों को स्वास्थ्य सेवा और सहायता प्रदान करने के लिए प्रतिबद्ध है। हम समय पर चिकित्सा सहायता, मार्गदर्शन और संसाधन प्रदान करके रोगियों और गुणवत्तापूर्ण स्वास्थ्यसेवा के बीच का अंतर पाटते हैं। हमारा मिशन यह सुनिश्चित करना है कि सभी को, वित्तीय पृष्ठभूमि की परवाह किए बिना, उचित चिकित्सा देखभाल मिले।",
    missionTitle: "हमारा लक्ष्य",
    missionDesc: "सभी वर्गों को, विशेषकर वंचित वर्गों को सुलभ, सस्ती और उच्च गुणवत्ता की स्वास्थ्य सेवा प्रदान करना।",
    visionTitle: "हमारी दृष्टि",
    visionDesc: "एक प्रमुख स्वास्थ्य संगठन बनना जो दयालु, रोगी-केंद्रित चिकित्सा सेवाओं के मानदंड निर्धारित करता है।",
    valuesTitle: "हमारे मूल मूल्य",
    value1: "करुणा - हम प्रत्येक रोगी की परिवार की तरह देखभाल करते हैं",
    value2: "उत्कृष्टता - चिकित्सा अभ्यास में उच्चतम मानक",
    value3: "पहुंच - सभी के लिए स्वास्थ्य सेवा",
    value4: "नवाचार - स्वास्थ्य सेवा के लिए आधुनिक समाधान"
  },
  Marathi: {
    aboutUs: "आमच्या बद्दल",
    companyName: "आरोग्य दूत",
    login: "लॉगिन",
    notification: "सूचना",
    galleryTitle1: "आमचे उद्योग आणि प्रकल्प",
    galleryTitle2: "आमचा प्रवास आणि कामगिरी",
    companyDescription: "आरोग्यदूत हा एक समर्पित वैद्यकीय संस्था आहे जो गरजू लोकांना आरोग्य सेवा आणि सहायता प्रदान करण्यासाठी वचनबद्ध आहे। आम्ही वेळेवर वैद्यकीय मदत, मार्गदर्शन आणि संसाधने प्रदान करून रुग्ण आणि गुणवत्तेच्या आरोग्य सेवेमधील अंतर कमी करतो। आमचे ध्येय हे आहे की सर्वांना, आर्थिक पार्श्वभूमीकडे दुर्लक्ष करून, योग्य वैद्यकीय काळजी मिळावी।",
    missionTitle: "आमचे ध्येय",
    missionDesc: "सर्व वर्गांना, विशेषत: वंचित वर्गांना सुलभ, सस्ती आणि उच्च गुणवत्तेची आरोग्य सेवा प्रदान करणे।",
    visionTitle: "आमची दृष्टी",
    visionDesc: "एक प्रमुख आरोग्य संस्था बनणे जी दयाळू, रुग्ण-केंद्रित वैद्यकीय सेवांचे मानदंड निर्धारित करते।",
    valuesTitle: "आमचे मूल मूल्य",
    value1: "करुणा - आम्ही प्रत्येक रुग्णाची कुटुंबाप्रमाणे काळजी घेतो",
    value2: "उत्कृष्टता - वैद्यकीय सरावातील सर्वोच्च मानदंड",
    value3: "सुलभता - सर्वांसाठी आरोग्य सेवा",
    value4: "नवीनता - आरोग्य सेवेसाठी आधुनिक उपाय"
  }
};

export default function AboutUs() {
  const navigate = useNavigate();
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = translations[selectedLanguage];

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white shadow-sm px-4 md:px-6 py-3 md:py-4">
        <div className="flex justify-between items-center">
          {/* Back Button and Logo */}
          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
            </button>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={logo}
                alt="Logo"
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
            <Search className="w-5 h-5 text-gray-600 cursor-pointer flex-shrink-0" />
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
            <div className="flex items-center gap-3 mb-4">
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
              <button
                onClick={() => navigate('/login')}
                className="ml-2 bg-white border border-gray-200 px-3 py-1 rounded-md text-sm font-semibold hover:bg-gray-50 whitespace-nowrap"
              >
                {t.login}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* About Us Title */}
        <div className="mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-center mb-6 text-gray-800">
            {t.aboutUs}
          </h1>
          
          {/* Company Description Card */}
          <div className="bg-white rounded-xl p-6 md:p-8 shadow-lg mb-8">
            <p className="text-gray-700 text-base md:text-lg leading-relaxed text-center mb-8">
              {t.companyDescription}
            </p>

            {/* Mission, Vision, Values Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Mission */}
              <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-lg p-6 border border-teal-200">
                <h3 className="text-xl font-bold text-teal-700 mb-3">{t.missionTitle}</h3>
                <p className="text-gray-700 text-sm md:text-base leading-relaxed">
                  {t.missionDesc}
                </p>
              </div>

              {/* Vision */}
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-6 border border-orange-200">
                <h3 className="text-xl font-bold text-orange-600 mb-3">{t.visionTitle}</h3>
                <p className="text-gray-700 text-sm md:text-base leading-relaxed">
                  {t.visionDesc}
                </p>
              </div>

              {/* Values */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                <h3 className="text-xl font-bold text-blue-700 mb-3">{t.valuesTitle}</h3>
                <ul className="space-y-2 text-sm md:text-base">
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold mt-1">•</span>
                    <span className="text-gray-700">{t.value1}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold mt-1">•</span>
                    <span className="text-gray-700">{t.value2}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold mt-1">•</span>
                    <span className="text-gray-700">{t.value3}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold mt-1">•</span>
                    <span className="text-gray-700">{t.value4}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery 1 */}
        <div className="mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 text-center">
            {t.galleryTitle1}
          </h2>
          <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg">
            <Swiper
              modules={[Autoplay, Navigation, Pagination]}
              autoplay={{
                delay: 4000,
                disableOnInteraction: false,
              }}
              navigation={true}
              pagination={{ clickable: true }}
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
              spaceBetween={20}
              className="gallery-swiper-1"
            >
              {galleryOne.map((image) => (
                <SwiperSlide key={image.id}>
                  <div className="relative group overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-all duration-300 aspect-square">
                    <img
                      src={image.image}
                      alt={image.title}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 bg-gray-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                      <p className="text-white font-semibold text-base md:text-lg">
                        {image.title}
                      </p>
                      <p className="text-gray-200 text-xs md:text-sm">
                        {image.description}
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>

        {/* Gallery 2 */}
        <div className="mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 text-center">
            {t.galleryTitle2}
          </h2>
          <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg">
            <Swiper
              modules={[Autoplay, Navigation, Pagination]}
              autoplay={{
                delay: 4000,
                disableOnInteraction: false,
              }}
              navigation={true}
              pagination={{ clickable: true }}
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
              spaceBetween={20}
              className="gallery-swiper-2"
            >
              {galleryTwo.map((image) => (
                <SwiperSlide key={image.id}>
                  <div className="relative group overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-all duration-300 aspect-square">
                    <img
                      src={image.image}
                      alt={image.title}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 bg-gray-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                      <p className="text-white font-semibold text-base md:text-lg">
                        {image.title}
                      </p>
                      <p className="text-gray-200 text-xs md:text-sm">
                        {image.description}
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>

      {/* Footer spacing */}
      <div className="h-12"></div>
    </div>
  );
}
