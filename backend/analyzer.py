import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression

def generate_dummy_data_1yr():
    """Generates 12 months of dummy KSEB usage data for a house"""
    months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']
    
    # Summer months (Apr, May) higher usage, winter (Dec, Jan) lower
    base_units = [280, 290, 250, 240, 230, 235, 230, 220, 200, 195, 210, 260]
    
    # Add some random noise using numpy
    noise = np.random.normal(0, 15, 12).astype(int)
    units = np.clip(np.array(base_units) + noise, 100, 500)
    
    # Calculate costs (simplified tiering: Rs 4 for <250, Rs 6.5 for >250)
    costs = np.where(units <= 250, units * 4.0, (250 * 4.0) + ((units - 250) * 6.5))
    
    df = pd.DataFrame({
        'Month': months,
        'Month_Index': np.arange(1, 13),
        'Units': units,
        'Cost': costs
    })
    return df

def predict_next_month_price(df):
    """Uses scikit-learn Linear Regression to predict next month's units and price"""
    X = df[['Month_Index']]
    y_units = df['Units']
    
    # Create weights to make the AI highly reactive to the newly uploaded bill (the 12th month)
    # This ensures the hackathon demo feels dynamic between different bill uploads
    weights = np.ones(len(X))
    weights[-1] = 10.0 # Give the current month 10x importance in the regression
    
    # Predict Units
    model = LinearRegression()
    model.fit(X, y_units, sample_weight=weights)
    next_unit = max(0, int(model.predict(pd.DataFrame({'Month_Index': [13]}))[0]))
    
    # Estimate Cost
    cost_model = LinearRegression()
    cost_model.fit(X, df['Cost'], sample_weight=weights)
    next_cost = max(0, int(cost_model.predict(pd.DataFrame({'Month_Index': [13]}))[0]))
    
    # Generate intelligent reasoning based on the regression slope and recent data
    slope = model.coef_[0]
    last_month_units = df['Units'].iloc[-1]
    
    reason = ""
    if slope > 3:
        reason = "Long-term upward trend. AI detected steady usage increase over the year. "
    elif slope < -3:
        reason = "Long-term savings trend. AI detected consistent reduction over the year. "
    else:
        reason = "Consumption is historically stable. "
        
    if next_unit > last_month_units:
        reason += "Expected to rise next month based on recent patterns."
    elif next_unit < last_month_units:
        reason += "Expected to drop next month following recent consumption dips."
    else:
        reason += "Expected to remain identical to this month."
        
    return next_unit, next_cost, reason

def calculate_sustainability_score(current_units, average_regional_units=200):
    """Calculates a custom sustainability score (0-100) using numpy logic"""
    ratio = current_units / average_regional_units
    score = np.clip(100 - ((ratio - 1) * 50), 0, 100)
    return int(score)

def generate_recommendation(predicted_units, current_units):
    """Generates an actionable recommendation based on the AI's predictions"""
    if predicted_units > current_units and predicted_units > 250:
        return "⚠️ High Risk of Tariff Jump: Your prediction puts you over the 250kWh threshold. We recommend heavily limiting AC usage and switching to LED lighting to stay in the cheaper 0-250 slab."
    elif predicted_units < current_units:
        return "✅ Great Job! The AI predicts a continuing drop in energy usage. Maintain your current routines (like relying on natural light and minimizing standby power) to lock in those savings."
    elif current_units > 350:
        return "⚠️ Heavy Usage Detected: Consider investing in a deep freezer energy-saver plug or ensuring your AC filters are professionally cleaned, as cooling appliances usually cause usage spikes."
    else:
        return "💡 Steady Consumption: To optimize further, consider running heavy appliances (like washing machines) during off-peak hours and checking window seals to prevent cooling loss."
