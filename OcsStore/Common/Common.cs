namespace OcsStore
{
    public class Common
    {
        public static string RemoveUnicode(string text)
        {
            string[] arr1 = new string[] { "á", "à", "ả", "ã", "ạ", "â", "ấ", "ầ", "ẩ", "ẫ", "ậ", "ă", "ắ", "ằ", "ẳ", "ẵ", "ặ",
    "đ",
    "é","è","ẻ","ẽ","ẹ","ê","ế","ề","ể","ễ","ệ",
    "í","ì","ỉ","ĩ","ị",
    "ó","ò","ỏ","õ","ọ","ô","ố","ồ","ổ","ỗ","ộ","ơ","ớ","ờ","ở","ỡ","ợ",
    "ú","ù","ủ","ũ","ụ","ư","ứ","ừ","ử","ữ","ự",
    "ý","ỳ","ỷ","ỹ","ỵ",};
            string[] arr2 = new string[] { "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a",
    "d",
    "e","e","e","e","e","e","e","e","e","e","e",
    "i","i","i","i","i",
    "o","o","o","o","o","o","o","o","o","o","o","o","o","o","o","o","o",
    "u","u","u","u","u","u","u","u","u","u","u",
    "y","y","y","y","y",};
            for (int i = 0; i < arr1.Length; i++)
            {
                text = text.Replace(arr1[i], arr2[i]);
                text = text.Replace(arr1[i].ToUpper(), arr2[i].ToUpper());
            }
            return text;
        }

        public static DateTime GetLocalDateWithoutTime(DateTime date)
        {
            date = date.ToLocalTime();
            return new DateTime(date.Year, date.Month, date.Day);
        }

        public static short[] ValuesStringToShorts(string valuesString)
        {
            var list = new List<short>();
            if (!string.IsNullOrEmpty(valuesString))
            {
                var customerIdArray = (valuesString ?? "").Split(',');
                foreach (var customerId in customerIdArray)
                {
                    if (!string.IsNullOrEmpty(customerId))
                        list.Add(short.Parse(customerId));
                }
            }
            return list.ToArray();
        }

        public static int[] ValuesStringToInts(string valuesString)
        {
            var list = new List<int>();
            if (!string.IsNullOrEmpty(valuesString))
            {
                var customerIdArray = (valuesString ?? "").Split(',');
                foreach (var customerId in customerIdArray)
                {
                    if (!string.IsNullOrEmpty(customerId))
                        list.Add(int.Parse(customerId));
                }
            }
            return list.ToArray();
        }
    }
}
