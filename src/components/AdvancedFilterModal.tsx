"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Navigation, RotateCcw, Check, SlidersHorizontal } from "lucide-react";

interface FilterState {
  radiusMeters: number;
  division: string;
  district: string;
  thana: string;
  specificArea: string;
  propertyType: string;
  minRooms: string;
  maxBudget: number;
}

interface AdvancedFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onApply: () => void;
  onReset: () => void;
  onTrackGPS: () => void;
  currentLocationName: string;
}

const BD_LOCATION_TREE: Record<string, Record<string, string[]>> = {
  Dhaka: {
    Dhaka: [
      "Shampur", "Dania", "Jatrabari", "Shonir Akhra", "Mirpur", "Dhanmondi",
      "Gulshan", "Banani", "Uttara", "Mohammadpur", "Badda", "Rampura",
      "Khilgaon", "Motijheel", "Bashundhara R/A", "Tejgaon", "Farmgate",
      "Lalbagh", "Wari", "Savar", "Dhamrai", "Keraniganj", "Nawabganj", "Dohar"
    ],
    Gazipur: ["Gazipur Sadar", "Tongi", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
    Narayanganj: ["Narayanganj Sadar", "Siddhirganj", "Fatullah", "Rupganj", "Sonargaon", "Araihazar", "Bandar"],
    Narsingdi: ["Narsingdi Sadar", "Madhabdi", "Palash", "Shibpur", "Monohardi", "Belabo", "Raipura"],
    Munshiganj: ["Munshiganj Sadar", "Sreenagar", "Sirajdikhan", "Louhajang", "Tongibari", "Gazaria"],
    Manikganj: ["Manikganj Sadar", "Singair", "Saturia", "Ghior", "Shivalaya", "Harirampur", "Daulatpur"],
    Tangail: ["Tangail Sadar", "Mirzapur", "Madhupur", "Sakhipur", "Kalihati", "Ghatail", "Bhuapur", "Gopalpur"],
    Kishoreganj: ["Kishoreganj Sadar", "Bhairab", "Bajitpur", "Kuliarchar", "Hossainpur", "Pakundia", "Karimganj"],
    Faridpur: ["Faridpur Sadar", "Boalmari", "Alfadanga", "Madhukhali", "Bhanga", "Nagarkanda", "Sadarpur"],
    Gopalganj: ["Gopalganj Sadar", "Kashiani", "Kotalipara", "Muksudpur", "Tungipara"],
    Madaripur: ["Madaripur Sadar", "Kalkini", "Rajoir", "Shibchar"],
    Rajbari: ["Rajbari Sadar", "Goalanda", "Pangsha", "Baliakandi", "Kalukhali"],
    Shariatpur: ["Shariatpur Sadar", "Damudya", "Naria", "Zajira", "Bhedarganj", "Gosairhat"],
  },
  Chattogram: {
    Chattogram: [
      "Kotwali", "Panchlaish", "Khulshi", "Agrabad", "Halishahar", "Pahartali",
      "Patenga", "Chandgaon", "Bakalia", "Bayezid", "Sitakunda", "Mirsharai",
      "Hathazari", "Raozan", "Patiya", "Anwara", "Boalkhali", "Chandanaish", "Satkania", "Lohagara"
    ],
    "Cox's Bazar": ["Cox's Bazar Sadar", "Chakaria", "Teknaf", "Ukhia", "Ramu", "Maheshkhali", "Pekua", "Kutubdia"],
    Cumilla: ["Cumilla Sadar", "Cumilla Sadar South", "Daudkandi", "Chandina", "Debidwar", "Muradnagar", "Laksam", "Chauddagram", "Barura"],
    Brahmanbaria: ["Brahmanbaria Sadar", "Ashuganj", "Sarail", "Kasba", "Nabinagar", "Bancharampur", "Akhaura"],
    Chandpur: ["Chandpur Sadar", "Hajiganj", "Kachua", "Shahrasti", "Matlab North", "Matlab South", "Faridganj", "Haimchar"],
    Feni: ["Feni Sadar", "Chhagalnaiya", "Daganbhuiyan", "Parshuram", "Fulgazi", "Sonagazi"],
    Lakshmipur: ["Lakshmipur Sadar", "Raipur", "Ramganj", "Ramgati", "Kamalnagar"],
    Noakhali: ["Noakhali Sadar (Maijdee)", "Begumganj", "Chatkhil", "Companiganj", "Senbagh", "Hatiya", "Subarnachar"],
    Khagrachhari: ["Khagrachhari Sadar", "Dighinala", "Panchhari", "Matiranga", "Ramgarh", "Manikchhari"],
    Rangamati: ["Rangamati Sadar", "Kaptai", "Baghaichhari", "Barkal", "Rajasthali", "Langadu"],
    Bandarban: ["Bandarban Sadar", "Lama", "Thanchi", "Ruma", "Rowangchhari", "Alikadam", "Naikhongchhari"],
  },
  Rajshahi: {
    Rajshahi: ["Boalia", "Motihar", "Rajpara", "Shah Makhdum", "Paba", "Godagari", "Tanore", "Bagmara", "Putia", "Charghat", "Bagha"],
    Bogura: ["Bogura Sadar", "Sherpur", "Shajahanpur", "Shibganj", "Sonatala", "Gabtali", "Sariakandi", "Adamdighi", "Dupchanchia", "Nandigram"],
    Pabna: ["Pabna Sadar", "Ishwardi", "Bera", "Santhia", "Sujanagar", "Chatmohar", "Bhangura", "Atgharia", "Faridpur"],
    Sirajganj: ["Sirajganj Sadar", "Ullapara", "Shahjadpur", "Belkuchi", "Kazipur", "Raiganj", "Tarash", "Kamarkhanda", "Chauhali"],
    Naogaon: ["Naogaon Sadar", "Mohadevpur", "Patnitala", "Dhamoirhat", "Sapahar", "Porsha", "Niamatpur", "Manda", "Atrai", "Raninagar"],
    Natore: ["Natore Sadar", "Singra", "Baraigram", "Gurudaspur", "Lalpur", "Bagatipara", "Naldanga"],
    Chapainawabganj: ["Chapainawabganj Sadar", "Shibganj", "Gomastapur", "Nachole", "Bholahat"],
    Joypurhat: ["Joypurhat Sadar", "Panchbibi", "Kalai", "Khetlal", "Akkelpur"],
  },
  Khulna: {
    Khulna: ["Khulna Sadar", "Sonadanga", "Khalishpur", "Daulatpur", "Khan Jahan Ali", "Dumuria", "Batiaghata", "Rupsha", "Paikgachha"],
    Jashore: ["Jashore Sadar", "Benapole (Sharsha)", "Jhikargachha", "Manirampur", "Abhaynagar", "Keshabpur", "Bagherpara", "Chaugachha"],
    Satkhira: ["Satkhira Sadar", "Tala", "Kalaroa", "Assasuni", "Debhata", "Kaliganj", "Shyamnagar"],
    Bagerhat: ["Bagerhat Sadar", "Mongla", "Fakirhat", "Mollahat", "Chitalmari", "Kachua", "Rampal", "Morrelganj", "Sarankhola"],
    Kushtia: ["Kushtia Sadar", "Kumarkhali", "Khoksa", "Mirpur", "Bheramara", "Daulatpur"],
    Jhenaidah: ["Jhenaidah Sadar", "Shailkupa", "Harinakunda", "Kaliganj", "Kotchandpur", "Maheshpur"],
    Chuadanga: ["Chuadanga Sadar", "Alamdanga", "Damurhuda", "Jibannagar"],
    Meherpur: ["Meherpur Sadar", "Gangni", "Mujibnagar"],
    Magura: ["Magura Sadar", "Sreepur", "Shalikha", "Mohammadpur"],
    Narail: ["Narail Sadar", "Lohagara", "Kalia"],
  },
  Sylhet: {
    Sylhet: ["Sylhet Sadar", "Kotwali", "Jalalabad", "South Surma", "Beanibazar", "Golapganj", "Zakiganj", "Kanaighat", "Jaintiapur", "Gowainghat", "Companiganj", "Bishwanath"],
    Moulvibazar: ["Moulvibazar Sadar", "Sreemangal", "Kulaura", "Barlekha", "Kamalganj", "Rajnagar", "Juri"],
    Habiganj: ["Habiganj Sadar", "Nabiganj", "Bahubal", "Chunarughat", "Madhabpur", "Lakhai", "Baniachong", "Ajmiriganj"],
    Sunamganj: ["Sunamganj Sadar", "Chhatak", "Jagannathpur", "Derai", "Shalla", "Tahirpur", "Bishwamvarpur", "Dharmapasha"],
  },
  Barishal: {
    Barishal: ["Barishal Sadar (Kotwali)", "Airport", "Kawnia", "Bandar", "Bakerganj", "Babuganj", "Wazirpur", "Banaripara", "Gournadi", "Agailjhara", "Mehendiganj", "Muladi"],
    Bhola: ["Bhola Sadar", "Char Fasson", "Lalmohan", "Borhanuddin", "Daulatkhan", "Tazumuddin", "Manpura"],
    Patuakhali: ["Patuakhali Sadar", "Kalapara (Kuakata)", "Galachipa", "Bauphal", "Dashmina", "Mirzaganj", "Dumki", "Rangabali"],
    Pirojpur: ["Pirojpur Sadar", "Mathbaria", "Bhandaria", "Kaukhali", "Nazirpur", "Nesarabad (Swarupkathi)", "Indurkani"],
    Jhalokati: ["Jhalokati Sadar", "Nalchity", "Rajapur", "Kathalia"],
    Barguna: ["Barguna Sadar", "Amtali", "Patharghata", "Betagi", "Bamna", "Taltali"],
  },
  Rangpur: {
    Rangpur: ["Rangpur Sadar", "Kotwali", "Tajhat", "Mahiganj", "Mithapukur", "Pirganj", "Badarganj", "Gangachara", "Kaunia", "Pirgachha", "Taraganj"],
    Dinajpur: ["Dinajpur Sadar", "Birganj", "Parbatipur", "Fulbari", "Birampur", "Hakimpur (Hili)", "Ghoraghat", "Nawabganj", "Chirirbandar", "Bochaganj", "Kaharole"],
    Kurigram: ["Kurigram Sadar", "Nageshwari", "Bhurungamari", "Ulipur", "Chilmari", "Rajarhat", "Phulbari", "Rowmari"],
    Gaibandha: ["Gaibandha Sadar", "Gobindaganj", "Palashbari", "Sadullapur", "Sundarganj", "Saghata", "Fulchhari"],
    Nilphamari: ["Nilphamari Sadar", "Saidpur", "Jaldhaka", "Kishoreganj", "Domar", "Dimla"],
    Lalmonirhat: ["Lalmonirhat Sadar", "Hatibandha", "Kaliganj", "Aditmari", "Patgram"],
    Thakurgaon: ["Thakurgaon Sadar", "Pirganj", "Ranisankail", "Baliadangi", "Haripur"],
    Panchagarh: ["Panchagarh Sadar", "Tetulia", "Boda", "Debiganj", "Atwari"],
  },
  Mymensingh: {
    Mymensingh: ["Mymensingh Sadar", "Kotwali", "Trishal", "Bhaluka", "Gaffargaon", "Muktagachha", "Fulbaria", "Ishwarganj", "Gauripur", "Nandail", "Haluaghat", "Phulpur"],
    Jamalpur: ["Jamalpur Sadar", "Sarishabari", "Melandaha", "Islampur", "Dewanganj", "Madarganj", "Bakshiganj"],
    Netrokona: ["Netrokona Sadar", "Kendua", "Mohanganj", "Durgapur", "Kalmakanda", "Barhatta", "Atpara", "Purbadhala", "Madan"],
    Sherpur: ["Sherpur Sadar", "Nakla", "Nalitabari", "Jhenaigati", "Sreebardi"],
  },
};

const DIVISIONS = ["All Divisions", ...Object.keys(BD_LOCATION_TREE)];
export default function AdvancedFilterModal({
  isOpen,
  onClose,
  filters,
  setFilters,
  onApply,
  onReset,
  onTrackGPS,
  currentLocationName,
}: AdvancedFilterModalProps) {
  if (!isOpen) return null;

  const availableDistricts: string[] =
    filters.division && filters.division !== "All Divisions" && BD_LOCATION_TREE[filters.division]
      ? Object.keys(BD_LOCATION_TREE[filters.division])
      : Object.values(BD_LOCATION_TREE).flatMap((dObj) => Object.keys(dObj));

  let availableThanas: string[] = [];
  if (filters.district && filters.district !== "All Districts") {
    for (const divKey of Object.keys(BD_LOCATION_TREE)) {
      if (BD_LOCATION_TREE[divKey][filters.district]) {
        availableThanas = BD_LOCATION_TREE[divKey][filters.district];
        break;
      }
    }
  } else if (
    filters.division &&
    filters.division !== "All Divisions" &&
    BD_LOCATION_TREE[filters.division]
  ) {
    availableThanas = Object.values(BD_LOCATION_TREE[filters.division]).flat();
  } else {
    availableThanas = Object.values(BD_LOCATION_TREE)
      .flatMap((dObj) => Object.values(dObj).flat())
      .slice(0, 40);
  }

  return (
    <AnimatePresence>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
        >
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#1D61E7]" />
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                Bangladesh Deep Location Filter
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-5 sm:p-6 space-y-5 max-h-[78vh] overflow-y-auto">
            <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-[#1D61E7]">Current Search Point</p>
                <p className="text-sm font-extrabold text-slate-900">{currentLocationName}</p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onTrackGPS}
                className="px-4 py-2 rounded-full bg-[#1D61E7] hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" /> Track My GPS
              </motion.button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold text-slate-800 block">
                1. Distance Range from Your GPS / Location (100m - 10,000m)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "All Bangladesh", val: 0 },
                  { label: "100 Meter", val: 100 },
                  { label: "500 Meter", val: 500 },
                  { label: "1,000 Meter (1 km)", val: 1000 },
                  { label: "5,000 Meter (5 km)", val: 5000 },
                  { label: "10,000 Meter (10 km)", val: 10000 },
                ].map((d) => {
                  const active = filters.radiusMeters === d.val;
                  return (
                    <button
                      key={d.val}
                      type="button"
                      onClick={() => setFilters({ ...filters, radiusMeters: d.val })}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-[#1D61E7] border-[#1D61E7] text-white shadow-xs"
                          : "bg-white border-slate-200 text-slate-700 hover:border-[#1D61E7]"
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-extrabold text-slate-800 block mb-1.5">
                  2. Division (বিভাগ)
                </label>
                <select
                  value={filters.division}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      division: e.target.value,
                      district: "All Districts",
                      thana: "All Areas",
                    })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#1D61E7]"
                >
                  {DIVISIONS.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-800 block mb-1.5">
                  3. District (জেলা)
                </label>
                <select
                  value={filters.district}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      district: e.target.value,
                      thana: "All Areas",
                    })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#1D61E7]"
                >
                  <option value="All Districts">
                    {filters.division !== "All Divisions"
                      ? `All ${filters.division} Districts (${availableDistricts.length})`
                      : "All Districts (64)"}
                  </option>
                  {availableDistricts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-800 block mb-1.5">
                  4. Thana / Area (থানা/এলাকা)
                </label>
                <select
                  value={filters.thana}
                  onChange={(e) => setFilters({ ...filters, thana: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#1D61E7]"
                >
                  <option value="All Areas">
                    {filters.district !== "All Districts"
                      ? `All ${filters.district} Areas (${availableThanas.length})`
                      : "All Areas"}
                  </option>
                  {availableThanas.map((th) => (
                    <option key={th} value={th}>
                      {th}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-extrabold text-slate-800 block mb-1.5">
                5. Specific Para / Road / Village (যেমন: Dania, Shonir Akhra, Road 4)
              </label>
              <input
                type="text"
                value={filters.specificArea}
                onChange={(e) => setFilters({ ...filters, specificArea: e.target.value })}
                placeholder="Type specific para, road or village..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-[#1D61E7]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold text-slate-800 block">
                6. Property / Mess Type (বাসা, ফ্ল্যাট বা মেস সিট)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {["All Types", "Flat", "House", "Mess Seat", "Sublet", "Commercial"].map((pt) => {
                  const active = filters.propertyType === pt;
                  return (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setFilters({ ...filters, propertyType: pt })}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-[#1D61E7] border-[#1D61E7] text-white"
                          : "bg-white border-slate-200 text-slate-700 hover:border-[#1D61E7]"
                      }`}
                    >
                      {pt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold text-slate-800 block">
                7. Minimum Rooms / Seats (কয় রুম বা সিট)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {["Any", "1+", "2+", "3+", "4+"].map((rm) => {
                  const active = filters.minRooms === rm;
                  return (
                    <button
                      key={rm}
                      type="button"
                      onClick={() => setFilters({ ...filters, minRooms: rm })}
                      className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        active
                          ? "bg-[#1D61E7] border-[#1D61E7] text-white"
                          : "bg-white border-slate-200 text-slate-700 hover:border-[#1D61E7]"
                      }`}
                    >
                      {rm}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-slate-800">8. Maximum Budget (সর্বোচ্চ বাজেট)</span>
                <span className="text-[#1D61E7]">৳{filters.maxBudget.toLocaleString()} / Month</span>
              </div>
              <input
                type="range"
                min={2000}
                max={100000}
                step={1000}
                value={filters.maxBudget}
                onChange={(e) => setFilters({ ...filters, maxBudget: Number(e.target.value) })}
                className="w-full accent-[#1D61E7] cursor-pointer"
              />
            </div>
          </div>

          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center gap-3">
            <button
              type="button"
              onClick={onReset}
              className="px-4 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                onApply();
                onClose();
              }}
              className="flex-1 py-2.5 rounded-full bg-[#1D61E7] hover:bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" /> Apply Filters
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
